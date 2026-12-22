const API_BASE = "http://localhost:8000/api/gmail";

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || data.error || `Request failed: ${response.status}`);
  }

  return data;
}

export async function getGmailStatus() {
  const response = await fetch(`${API_BASE}/status/`, {
    credentials: "include",
  });

  if (response.status === 401) {
    return { connected: false };
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Could not check Gmail connection.");
  }

  return data;
}

export async function connectGmail(email = "") {
  const endpoint = `/connect/?email=${encodeURIComponent(email.trim())}`;
  return apiRequest(endpoint);
}

export async function listMessageIds(pageToken = null) {
  const endpoint = pageToken
    ? `/messages/?pageToken=${encodeURIComponent(pageToken)}`
    : "/messages/";

  return apiRequest(endpoint);
}

export async function getMessageDetails(id) {
  const data = await apiRequest(`/messages/${encodeURIComponent(id)}/`);

  return {
    id: data.id,
    subject: data.subject || "(no subject)",
    from: data.from || "(unknown sender)",
    snippet: data.snippet || "",
    bodyText: (data.body || data.snippet || "").trim(),
  };
}
