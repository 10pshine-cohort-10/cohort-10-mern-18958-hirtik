import { RowDataPacket } from "mysql2/promise";

export interface UserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  created_at: Date;
}

export interface PublicUserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  created_at: Date;
}

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  createdAt: string;
}

export interface AuthenticatedUser {
  id: number;
  email: string;
}

export interface AuthTokenPayload {
  userId: number;
  email: string;
}

export interface SignupInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResult {
  token: string;
  user: PublicUser;
}
