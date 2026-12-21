import type { User } from "../types";
import {
  apiRequest,
  clearSessionStorage,
  CURRENT_USER_KEY,
  getStoredToken,
  setStoredToken,
} from "./apiClient";

export { CURRENT_USER_KEY };

interface AuthResponse {
  token?: string;
  user?: User;
}

function writeStoredUser(user: User): void {
  try {
    window.localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } catch {
    throw new Error("Unable to access browser storage. Please check storage permissions.");
  }
}

function extractUser(payload: AuthResponse | User): User {
  if ("user" in payload && payload.user) {
    return payload.user;
  }
  const candidate = payload as User;
  if (
    typeof candidate.id === "string" &&
    typeof candidate.name === "string" &&
    typeof candidate.email === "string"
  ) {
    return {
      id: candidate.id,
      name: candidate.name,
      email: candidate.email,
    };
  }
  throw new Error("Invalid user response from server.");
}

export async function signup(name: string, email: string, password: string): Promise<User> {
  try {
    const data = await apiRequest<AuthResponse>("/api/auth/signup", {
      method: "POST",
      requiresAuth: false,
      body: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      },
    });

    if (data.token) {
      setStoredToken(data.token);
    }
    const user = extractUser(data);
    writeStoredUser(user);
    return user;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Unable to create account. Please try again.", { cause: error });
  }
}

export async function login(email: string, password: string): Promise<User> {
  try {
    const data = await apiRequest<AuthResponse>("/api/auth/login", {
      method: "POST",
      requiresAuth: false,
      body: {
        email: email.trim().toLowerCase(),
        password,
      },
    });

    if (data.token) {
      setStoredToken(data.token);
    }
    const user = extractUser(data);
    writeStoredUser(user);
    return user;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Unable to sign in. Please try again.", { cause: error });
  }
}

export async function logout(): Promise<void> {
  try {
    if (getStoredToken()) {
      await apiRequest<void>("/api/auth/logout", {
        method: "POST",
        requiresAuth: true,
      });
    }
  } catch {
    // Clear local session even if the server logout call fails.
  } finally {
    clearSessionStorage();
  }
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const token = getStoredToken();
    if (!token) {
      return null;
    }

    const data = await apiRequest<AuthResponse | User>("/api/auth/me", {
      method: "GET",
      requiresAuth: true,
    });
    const user = extractUser(data);
    writeStoredUser(user);
    return user;
  } catch {
    clearSessionStorage();
    return null;
  }
}
