import mysql, { Pool, PoolConnection, PoolOptions } from "mysql2/promise";
import { logger } from "./logger";

const poolConfig: PoolOptions = {
  host: process.env.DB_HOST ?? "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER ?? "root",
  password: process.env.DB_PASSWORD ?? "",
  database: process.env.DB_NAME ?? "notes_app",
  waitForConnections: true,
  connectionLimit: 10,
};

export const pool: Pool = mysql.createPool(poolConfig);

/**
 * Verifies database connectivity by acquiring, pinging, and releasing a pooled connection.
 */
export async function checkDbConnection(): Promise<void> {
  let connection: PoolConnection | null = null;
  try {
    connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    connection = null;
    logger.info("Database connected");
  } catch (error: unknown) {
    logger.error({ err: error }, "Failed to connect to database");
    throw error;
  } finally {
    if (connection !== null) {
      connection.release();
    }
  }
}
