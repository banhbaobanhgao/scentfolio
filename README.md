# Scentfolio

Scentfolio is a personal fragrance collection and discovery application developed for CS361 Software Engineering I at Oregon State University. It helps users organize the fragrances they own and choose a scent based on the season and occasion.

## Features

- Add, view, edit, and remove fragrances.
- Search by name, brand, or notes and filter by brand, season, and occasion.
- Sort fragrances alphabetically by name or brand.
- Discover fragrances from the collection based on selected preferences.
- Detect exact and likely duplicate entries before saving.
- Save the collection in browser local storage and optionally restore the 13 sample fragrances.

Season and occasion tags are editable suggestions, not official fragrance classifications. Recommendation percentages measure matches to the selected tags.

## Local setup

Requirements: Node.js 20.19+ on the Node 20 line, or Node.js 22.12+; npm; Python 3 and the dependencies required by each microservice.

In the Scentfolio project directory, install the frontend dependencies:

```bash
npm ci
```

The four Python microservices are separate projects and are not bundled in this repository. Obtain access to each project from the CS361 team. In each project's own directory, install its dependencies using `python3 -m pip install -r requirements.txt` if a requirements file is provided. The Data Sorting service requires Flask (`python3 -m pip install flask`). A Python virtual environment is recommended.

Start each microservice in its own terminal:

| Microservice | Pool | Startup command | Port |
| --- | --- | --- | --- |
| Search / Filter | Small | `python3 search_filter_api.py` | 5003 |
| Recommendation / Matching | Big | `python3 recommendation_service.py` | 5002 |
| Duplicate Detection | Big | `python3 duplicate_service.py` | 5004 |
| Data Sorting | Big | `python3 Data_Sorting_Microservice.py` | 5005 |

Keep all four servers running. In a separate terminal, from the Scentfolio directory, run:

```bash
npm run dev
```

Open `http://localhost:5173` (or the local URL printed by Vite). Use the development server for the integrated application; the API routes are configured in Vite's development proxy.

To check the production bundle:

```bash
npm run build
```

A standalone production deployment would also need equivalent HTTP routing to the microservices.

## Microservice communication

Scentfolio sends JSON POST requests using `fetch()` in `src/fragranceServices.ts`. The Vite proxy forwards each request to the appropriate independently running Python server and removes the `/api` prefix. Each microservice returns a JSON response. The application does not import or directly execute Python service functions, and the services do not share a database.

| Service | Frontend route | Request fields | Response fields |
| --- | --- | --- | --- |
| Search / Filter | `/api/search` | `data_set`, `keyword` or `filters` | Array of matching records |
| Recommendation / Matching | `/api/recommend` | `items`, `preferences` | `status`, `data` (items and match scores) |
| Duplicate Detection | `/api/check-duplicates` | `new_record`, `existing_records`, `compare_fields`, `threshold` | `status`, `data` (duplicate flag, exact and likely matches) |
| Data Sorting | `/api/sort` | `data`, `sort_type`, `order` | `status`, `sorted_data` |

The frontend expands combined season and occasion tags for matching, combines filter results, and maps returned IDs or sorted values back to the original records. These adaptations preserve the individual service contracts. Duplicate checks compare name and brand at an 85% similarity threshold, excluding the current record when its identity is edited.

## Project structure

- `src/App.tsx`: application screens, fragrance records, user interactions, and local storage.
- `src/fragranceServices.ts`: HTTP requests and response handling for the four services.
- `src/index.css`: application styling and responsive layout.
- `vite.config.ts`: local HTTP proxy configuration.

## Manual verification

Check searching, filtering, sorting, recommendations, adding and editing records, duplicate warnings, removal, and sample restoration. In browser developer tools, use Network > Fetch/XHR to inspect requests and responses. Each Python terminal should show the corresponding POST requests.

To test error recovery, stop one microservice, trigger its feature, and confirm that the application displays error feedback. Restart the service and retry. Keep the other services running. If a port is already in use, check whether the original service is still running before starting another instance.

The Help page includes a sample collection reset. Confirming this action replaces the current collection with the default 13 fragrances, so only use it when existing entries are no longer needed.
