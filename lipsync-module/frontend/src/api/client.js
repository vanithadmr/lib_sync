// Centralized API configuration
// Update BASE_URL to point to your backend server.
// - Use your machine's LAN IP when testing on a physical device
// - Use 10.0.2.2 for Android emulator pointing to localhost
// - Use localhost for iOS simulator / web

export const BASE_URL = 'http://localhost:4000/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.error || `Request failed with status ${res.status}`);
  }

  return res.json();
}

export const api = {
  // Twins
  getTwin: (twinId) => request(`/twins/${twinId}`),
  updateTwin: (twinId, data) =>
    request(`/twins/${twinId}`, { method: 'PATCH', body: JSON.stringify(data) }),
  createTwin: (data) => request(`/twins`, { method: 'POST', body: JSON.stringify(data) }),

  // Lip sync
  createLipsyncJob: (twinId, scriptText) =>
    request(`/twins/${twinId}/lipsync/jobs`, {
      method: 'POST',
      body: JSON.stringify({ scriptText }),
    }),
  getLipsyncJob: (jobId) => request(`/lipsync/jobs/${jobId}`),
  listLipsyncJobs: (twinId) => request(`/twins/${twinId}/lipsync/jobs`),
};
