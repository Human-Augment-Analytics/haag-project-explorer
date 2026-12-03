# HAAG Project Explorer
The goal of this project explorer is to provide visibility into the projects under HAAG. This repository holds the metadata for HAAG research projects that will be displayed on the HAAG website.

## Contributing

How to make changes — setup, the common tasks (recruitment phase, adding a project or person, editing page text, changing the nav, adding a page), and the checks to run before a PR — lives in [CONTRIBUTING.md](CONTRIBUTING.md). The codebase rules are in [AGENTS.md](AGENTS.md).

## Template
This is the template to be used to structure the metadata. For fields (such as links) that you want to leave blank, please populate with `null`.

```yaml
id: project-id # choose a simple id for the project
name: Project Title
status: Active      # Proposed | New | Active | Wrapping up | Writing publication | Closed
visibility: private # For project visibility. public | private (if not to be publicly visible at this time)
recruiting: false # boolean - set to true if the project is currently recruiting
faculty: # PI / Faculty
  - 
researchers: # List research contributors here
  - 
  -
advisors: # List computational advisors if any exist on the project (if none exist, mark as null).
  - 
  - 
summary: > # Summarize the project
  Summary here.
tags: # Optional for now, but will be used to categorize the projects into groupings (such as unit groups). If unknown, mark with null.
  - 
  -
links:
  github: null      # e.g. https://github.com/... (placeholder, if public)
  docs: null        # e.g. https://example.com/docs (Could be README, wiki, github pages, project website, etc.)
  publication: null # e.g. https://doi.org/... (If exists/preprint/completed)
  forum: null       # link to forum - @James Hennessy - leave null for now
  contact: null     # e.g. mailto:lab@example.edu (Contact to reach out to for interested parties, or null if none)
```

## Example

See `projects/photogrammetry.yml` as an example.

## Adding a new project

See [CONTRIBUTING.md](CONTRIBUTING.md#add-a-project): create the YAML file from the template above, add its filename to `projects/manifest.json`, and run `make check`. The manifest is the source of truth for which project files the explorer loads.
