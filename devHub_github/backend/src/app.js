import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import routes from "./routes.js";



const app = express();
app.set("trust proxy", 1);

// Allow frontend origin(s) during dev
app.use(cors({ origin: true, credentials: true }));
app.use(helmet());
app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev"));

app.get("/healthz", (_req, res) => res.json({ ok: true, message: "DevHub backend is running!" }));

app.use("/api", routes);

export default app;
