type ApiRequestOptions = Omit<RequestInit, 'headers'> & {
  accessToken: string
  headers?: HeadersInit
}

type ApiErrorPayload = {
  error?: string
}

export async function apiRequest<T>(
  path: string,
  { accessToken, headers, ...init }: ApiRequestOptions,
) {
  const response = await fetch(`${import.meta.env.VITE_API_BASE_URL ?? ''}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...headers,
    },
  })

  if (!response.ok) {
    throw new Error(await readApiError(response))
  }

  return (await response.json()) as T
}

export function apiGet<T>(path: string, accessToken: string) {
  return apiRequest<T>(path, {
    accessToken,
  })
}

export function apiPost<T>(path: string, accessToken: string, body: unknown) {
  return apiRequest<T>(path, {
    accessToken,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
}

async function readApiError(response: Response) {
  try {
    const data = (await response.json()) as ApiErrorPayload
    if (data.error) {
      return data.error
    }
  } catch {
    return 'Request failed.'
  }

  return 'Request failed.'
}
