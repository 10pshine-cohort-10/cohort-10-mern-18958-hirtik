import { getApiBaseUrl } from "../config/env";

export const TOKEN_STORAGE_KEY = "mern_notes_token";
export const CURRENT_USER_KEY = "mern_notes_current_user";

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  requiresAuth?: boolean;
}

interface ApiErrorPayload {
  error?: {
    message?: string;
  };
  message?: string;
}

export function getStoredToken(): string | null {
  try {
    const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    return token && token.trim().length > 0 ? token : null;
  } catch {
    return null;
  }
}

export function setStoredToken(token: string): void {
  try {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    throw new Error("Unable to access browser storage. Please check storage permissions.");
  }
}

export function clearSessionStorage(): void {
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    window.localStorage.removeItem(CURRENT_USER_KEY);
  } catch {
    // Ignore storage errors during cleanup.
  }
}

export const navigation = {
  assign(url: string): void {
    window.location.assign(url);
  },
};

function redirectToLogin(): void {
  if (typeof window !== "undefined" && window.location.pathname !== "/login") {
    navigation.assign("/login");
  }
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { body, headers: customHeaders, requiresAuth = true, ...rest } = options;
  const baseUrl = getApiBaseUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${baseUrl}${normalizedPath}`;

  const headers = new Headers(customHeaders);
  if (body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const token = getStoredToken();
  if (requiresAuth && token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
      { cause: error },
    );
  }

  let parsedBody: unknown = null;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      parsedBody = await response.json();
    } catch {
      parsedBody = null;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && requiresAuth) {
      clearSessionStorage();
      redirectToLogin();
    }

    const errorPayload = parsedBody as ApiErrorPayload | null;
    const serverMessage =
      errorPayload?.error?.message ??
      errorPayload?.message ??
      `Request failed with status ${response.status}.`;
    throw new Error(serverMessage);
  }

  return parsedBody as T;
}
