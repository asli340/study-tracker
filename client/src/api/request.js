export async function request(path, options = {}) {
  const { body, headers, ...rest } = options;

  const response = await fetch(path, {
    ...rest,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Unexpected response from server (${response.status})`);
    }
  }

  if (!response.ok) {
    const serverMessage = data?.error?.message || `Request failed with status ${response.status}`;
    const err = new Error(serverMessage);
    err.status = data?.error?.status || response.status;
    err.details = data?.error?.details || null;
    throw err;
  }

  return data;
}
