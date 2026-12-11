import type { User } from "../types";

interface StoredUser extends User {
  password: string;
}

export const CURRENT_USER_KEY = "mern_notes_current_user";
const USERS_KEY = "mern_notes_users";
const MOCK_DELAY_MS = 150;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function delay(ms: number = MOCK_DELAY_MS): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new Error("Unable to access browser storage. Please check storage permissions.");
  }
}

function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    throw new Error("Unable to clear session from browser storage.");
  }
}

function isValidUserShape(value: unknown): value is User {
  if (!value || typeof value !== "object") {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.name === "string" &&
    typeof candidate.email === "string"
  );
}

function toPublicUser(user: StoredUser): User {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
}

export async function signup(name: string, email: string, password: string): Promise<User> {
  try {
    await delay();
    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      throw new Error("Name is required.");
    }
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      throw new Error("Please enter a valid email address.");
    }
    if (password.length < 8) {
      throw new Error("Password must be at least 8 characters long.");
    }

    const users = readStorage<StoredUser[]>(USERS_KEY, []);
    const existing = users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (existing) {
      throw new Error("An account with this email already exists.");
    }

    const newUser: StoredUser = {
      id: generateId(),
      name: trimmedName,
      email: normalizedEmail,
      password,
    };

    users.push(newUser);
    writeStorage(USERS_KEY, users);

    const publicUser = toPublicUser(newUser);
    writeStorage(CURRENT_USER_KEY, publicUser);
    return publicUser;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Unable to create account. Please try again.", { cause: error });
  }
}

export async function login(email: string, password: string): Promise<User> {
  try {
    await delay();
    const normalizedEmail = email.trim().toLowerCase();

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      throw new Error("Please enter a valid email address.");
    }
    if (password.length < 8) {
      throw new Error("Password must be at least 8 characters long.");
    }

    const users = readStorage<StoredUser[]>(USERS_KEY, []);
    const matched = users.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === password,
    );

    if (!matched) {
      throw new Error("Invalid email or password.");
    }

    const publicUser = toPublicUser(matched);
    writeStorage(CURRENT_USER_KEY, publicUser);
    return publicUser;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Unable to sign in. Please try again.", { cause: error });
  }
}

export async function logout(): Promise<void> {
  try {
    await delay(80);
    removeStorage(CURRENT_USER_KEY);
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Unable to sign out. Please try again.", { cause: error });
  }
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const stored = readStorage<unknown>(CURRENT_USER_KEY, null);
    if (!isValidUserShape(stored)) {
      return null;
    }
    const users = readStorage<StoredUser[]>(USERS_KEY, []);
    const exists = users.find((u) => u.id === stored.id);
    if (!exists) {
      removeStorage(CURRENT_USER_KEY);
      return null;
    }
    return toPublicUser(exists);
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Unable to restore user session.", { cause: error });
  }
}
