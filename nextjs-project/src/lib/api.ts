const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export async function apiFetch<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error("API_URL_NOT_CONFIGURED");
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });

  if (!res.ok) {
    const error = await res
      .json()
      .catch(() => ({ statusCode: res.status, message: res.statusText }));
    throw error;
  }

  const json = await res.json();
  // Support both `{ data: T }` envelope and raw `T`
  return (json.data ?? json) as T;
}
