import { z } from 'zod';

const API_URL = import.meta.env.VITE_API_URL ?? '';

type RequestInitOpts = Parameters<typeof fetch>[1];

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

async function request<T extends z.ZodType>(
  path: string,
  options: { schema: T; init?: RequestInitOpts },
): Promise<z.infer<T>> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options.init,
    headers: { 'Content-Type': 'application/json', ...options.init?.headers },
    credentials: 'include',
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.code ?? 'UNKNOWN', body.message ?? res.statusText);
  }
  const json = await res.json();
  return options.schema.parse(json);
}

export const api = {
  get: <T extends z.ZodType>(path: string, schema: T) =>
    request(path, { schema }),
  post: <T extends z.ZodType>(path: string, body: unknown, schema: T) =>
    request(path, { schema, init: { method: 'POST', body: JSON.stringify(body) } }),
};
