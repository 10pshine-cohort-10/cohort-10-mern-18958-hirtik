import "dotenv/config";
import app from "./app";
import { checkDbConnection } from "./config/db";
import { getJwtConfig } from "./config/env";
import { logger } from "./config/logger";

const PORT: number = Number(process.env.PORT) || 5000;

async function startServer(): Promise<void> {
  try {
    getJwtConfig();
    await checkDbConnection();
    app.listen(PORT, (error?: Error) => {
      if (error) {
        logger.error({ err: error }, "Failed to start server");
        process.exit(1);
      }
      logger.info(`Server running on port ${PORT}`);
    });
  } catch (error: unknown) {
    logger.error({ err: error }, "Server startup aborted");
    process.exit(1);
  }
}

void startServer();
process.on("unhandledRejection", (err) => logger.error({ err }, "Unhandled promise rejection"));
process.on("uncaughtException", (err) => {
  logger.fatal({ err }, "Uncaught exception");
  process.exit(1);
});
