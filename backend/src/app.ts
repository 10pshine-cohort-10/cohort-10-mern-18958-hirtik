import express, { Application, Request, Response } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import { logger } from "./config/logger";

const app: Application = express();

app.use(cors());
app.use(express.json());
app.use(pinoHttp({ logger }));

app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

export default app;