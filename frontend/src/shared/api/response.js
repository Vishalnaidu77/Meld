export async function parseApiResponse(response, action) {
  const responseText = await response.text();
  let data;

  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    const error = new Error(`${action} returned an unexpected response (HTTP ${response.status}).`);
    error.status = response.status;
    throw error;
  }

  if (!response.ok) {
    const error = new Error(data.message || data.error || `${action} failed (HTTP ${response.status}).`);
    error.status = response.status;
    throw error;
  }

  return data;
}
