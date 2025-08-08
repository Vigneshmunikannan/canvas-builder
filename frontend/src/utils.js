// Helper to fetch and check JSON response errors
export async function fetchJson(url, options) {
  const res = await fetch(url, options);
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'API error');
  return json;
}
