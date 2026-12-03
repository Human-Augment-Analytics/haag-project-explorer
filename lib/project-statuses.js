import PROJECT_STATUSES from './project-statuses.json' with { type: 'json' };

export { PROJECT_STATUSES };

export function isProjectStatus(value) {
  return PROJECT_STATUSES.includes(value);
}

export function parseProjectStatusesPayload(payload) {
  if (!payload || typeof payload !== 'object' || !Array.isArray(payload.projects)) {
    throw new Error('Project status response must contain a projects array');
  }

  const byId = new Map();
  for (const entry of payload.projects) {
    if (!entry || typeof entry !== 'object') continue;
    if (typeof entry.id !== 'string' || !isProjectStatus(entry.status)) {
      throw new Error('Project status response contains an invalid project record');
    }
    if (byId.has(entry.id)) {
      throw new Error(`Duplicate project status id: ${entry.id}`);
    }
    byId.set(entry.id, entry.status);
  }

  return byId;
}

export async function fetchProjectStatuses(endpoint, timeoutMs = 3500) {
  if (!endpoint) return new Map();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(endpoint, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
      cache: 'no-store',
    });
    if (!response.ok) throw new Error(`Project status request failed: ${response.status}`);

    const payload = await response.json();
    return parseProjectStatusesPayload(payload);
  } finally {
    clearTimeout(timeout);
  }
}

export function overlayProjectStatuses(projects, statuses) {
  // A Proposed project never goes on the explorer, whatever the endpoint sends.
  return projects
    .map((project) => {
      const status = statuses.get(project.id);
      if (!status) return project;
      return { ...project, status };
    })
    .filter((project) => project.status !== 'Proposed');
}
