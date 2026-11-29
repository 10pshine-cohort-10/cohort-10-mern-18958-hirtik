import "dotenv/config";
import app from "./app";
import { logger } from "./config/logger";

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, (error?: Error) => {
  if (error) {
    logger.error({ err: error }, "Failed to start server");
    process.exit(1);
  }
  logger.info(`Server running on port ${PORT}`);
});