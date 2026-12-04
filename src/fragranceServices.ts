import type { Draft, Fragrance } from "./App";

export type CollectionFilters = {
  brands: string[];
  seasons: string[];
  occasions: string[];
};

export type SortOption = "default" | "name-asc" | "name-desc" | "brand-asc" | "brand-desc";

export type Recommendation = {
  fragrance: Fragrance;
  match: number;
};

export type DuplicateMatch =
  | { kind: "exact"; fragrance: Fragrance; similarity: 100 }
  | { kind: "likely"; fragrance: Fragrance; similarity: number }
  | null;

const normalize = (value: string) => value.trim().toLocaleLowerCase();

const normalizeTag = (value: string) => {
  const normalized = normalize(value);
  if (normalized === "everyday") return "casual";
  if (normalized === "work") return "daytime";
  return normalized;
};

// Send search and filter requests through the Vite HTTP proxy.
async function searchRequest<T>(body: object): Promise<T[]> {
  const response = await fetch("/api/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error("Search / Filter service is unavailable.");
  const results = await response.json();
  if (!Array.isArray(results)) throw new Error("Invalid search response.");
  return results;
}

export async function searchAndFilterFragrances(
  fragrances: Fragrance[],
  query: string,
  filters: CollectionFilters,
): Promise<Fragrance[]> {
  let results = [...fragrances];
  if (query.trim()) {
    const data_set = results.map(({ id, name, brand, notes }) => ({ id, name, brand, notes }));
    const matches = await searchRequest<{ id: string }>({ data_set, keyword: query.trim() });
    const ids = new Set(matches.map((item) => item.id));
    results = results.filter((item) => ids.has(item.id));
  }

  // The service accepts one exact value per field. Expand combined tags
  // into individual rows, then union selections within each category.
  const categories = [
    { field: "brand", choices: filters.brands },
    { field: "season", choices: filters.seasons },
    { field: "occasion", choices: filters.occasions },
  ] as const;
  for (const { field, choices } of categories) {
    if (!choices.length || !results.length) continue;
    const data_set = results.flatMap((item) =>
      (field === "brand" ? [normalize(item.brand)] : item[field].split("/").map(normalizeTag))
        .map((value) => ({ id: item.id, [field]: value })),
    );
    const matches = await Promise.all(choices.map((choice) =>
      searchRequest<{ id: string }>({
        data_set,
        filters: { [field]: field === "brand" ? normalize(choice) : normalizeTag(choice) },
      }),
    ));
    const ids = new Set(matches.flat().map((item) => item.id));
    results = results.filter((item) => ids.has(item.id));
  }
  return results;
}

// Send the selected field values to the independent Data Sorting service.
export async function sortFragrances(
  fragrances: Fragrance[],
  sort: SortOption,
): Promise<Fragrance[]> {
  if (sort === "default" || !fragrances.length) return [...fragrances];

  const [field, direction] = sort.split("-") as ["name" | "brand", "asc" | "desc"];
  const response = await fetch("/api/sort", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      data: fragrances.map((item) => item[field]),
      sort_type: "alphabetical",
      order: direction === "asc" ? "ascending" : "descending",
    }),
  });
  if (!response.ok) throw new Error("Data Sorting service is unavailable.");
  const result = await response.json();
  if (result.status !== "success" || !Array.isArray(result.sorted_data) ||
      result.sorted_data.length !== fragrances.length) {
    throw new Error("Invalid sorting response.");
  }

  // Keep a queue per value so repeated brands or names retain every record.
  const groups = new Map<string, Fragrance[]>();
  for (const item of fragrances) {
    const group = groups.get(item[field]) ?? [];
    group.push(item);
    groups.set(item[field], group);
  }
  return result.sorted_data.map((value: unknown) => {
    if (typeof value !== "string") throw new Error("Invalid sorted value.");
    const item = groups.get(value)?.shift();
    if (!item) throw new Error("Invalid sorted value.");
    return item;
  });
}

// Send preferences to the independent Recommendation Microservice.
export async function recommendFragrances(
  fragrances: Fragrance[],
  season: string,
  occasion: string,
): Promise<Recommendation[]> {
  if ((!season && !occasion) || !fragrances.length) return [];

  const preferences: { season?: string; occasion?: string } = {};
  if (season) preferences.season = normalizeTag(season);
  if (occasion) preferences.occasion = normalizeTag(occasion);

  // Convert combined wardrobe tags into arrays understood by the service.
  const items = fragrances.map((fragrance) => ({
    ...fragrance,
    season: fragrance.season.split("/").map(normalizeTag).filter(Boolean),
    occasion: fragrance.occasion.split("/").map(normalizeTag).filter(Boolean),
  }));

  const response = await fetch("/api/recommend", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items, preferences }),
  });
  if (!response.ok) throw new Error("Recommendation service is unavailable.");
  const result = await response.json();
  if (result.status !== "success" || !Array.isArray(result.data)) {
    throw new Error("Invalid recommendation response.");
  }

  // Keep the original records for display; use the service's ranking and scores.
  return result.data.map((match: { item: { id: string }; match_score: number }) => {
    const fragrance = fragrances.find((item) => item.id === match.item?.id);
    if (!fragrance || typeof match.match_score !== "number" ||
        !Number.isFinite(match.match_score) || match.match_score < 0 || match.match_score > 100) {
      throw new Error("Invalid recommendation result.");
    }
    return { fragrance, match: match.match_score };
  });
}

// Check duplicates through the independent Python service.
export async function checkDuplicate(
  fragrances: Fragrance[],
  draft: Draft,
): Promise<DuplicateMatch> {
  const response = await fetch("/api/check-duplicates", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      new_record: { name: draft.name, brand: draft.brand },
      existing_records: fragrances.map(({ id, name, brand }) => ({ id, name, brand })),
      compare_fields: ["name", "brand"],
      threshold: 85,
    }),
  });
  if (!response.ok) throw new Error("Duplicate Detection service is unavailable.");
  const result = await response.json();
  const data = result.data;
  if (result.status !== "success" || typeof data?.duplicate_found !== "boolean" ||
      !Array.isArray(data.exact_duplicates) || !Array.isArray(data.likely_duplicates)) {
    throw new Error("Invalid duplicate detection response.");
  }
  if (!data.duplicate_found) return null;

  // Exact matches take priority over likely matches.
  const exact = data.exact_duplicates[0];
  const likely = data.likely_duplicates.reduce(
    (best: { similarity: number } | undefined, match: { similarity: number }) =>
      !best || match.similarity > best.similarity ? match : best,
    undefined,
  );
  const match = exact ?? likely;
  const fragrance = fragrances.find((item) => item.id === match?.record?.id);
  if (!fragrance || typeof match.similarity !== "number" ||
      !Number.isFinite(match.similarity) || match.similarity < 0 || match.similarity > 100) {
    throw new Error("Invalid duplicate match.");
  }
  return exact
    ? { kind: "exact", fragrance, similarity: 100 }
    : { kind: "likely", fragrance, similarity: match.similarity };
}
