# Project status endpoint contract

The Admin Directory is the source of truth for project lifecycle status. The
public Project Explorer consumes the machine-readable
[`project-statuses.openapi.yml`](project-statuses.openapi.yml) contract.

## Request

<!-- PLACEHOLDER: replace this URL once the Directory team provides the deployed public endpoint. -->

```text
GET https://example.invalid/api/projects/statuses
```

- Public, read-only, no authentication.
- CORS must allow the origin serving the Project Explorer.
- The response uses the project `id` from `projects/*.yml`.
- Names must not be used for matching.

## Response

```json
{
  "updated_at": "2026-11-23T12:00:00Z",
  "projects": [
    { "id": "bird-behavior", "status": "Active" },
    { "id": "photogrammetry", "status": "Wrapping up" }
  ]
}
```

The allowed lifecycle values are:

- `Proposed`
- `New`
- `Active`
- `Wrapping up`
- `Writing publication`
- `Closed`

Public feeds should omit private projects and proposed projects.

## Explorer behavior

- A matching status replaces the committed YAML status in the browser.
- A missing or invalid project record keeps the committed YAML status.
- A request failure, invalid JSON, duplicate ID, or invalid status keeps all
  committed YAML statuses.
- Requests time out after 3.5 seconds.
- Private visibility remains controlled locally by `visibility: public | private`.

## Configuration

<!-- PLACEHOLDER: set NEXT_PUBLIC_PROJECT_STATUSES_ENDPOINT only after the final public endpoint URL is known. -->
Set `NEXT_PUBLIC_PROJECT_STATUSES_ENDPOINT` to the final public endpoint URL.
If it is not set, the explorer uses only committed project YAML statuses.
