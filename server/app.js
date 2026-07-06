import cors from "cors";
import express from "express";
import routes from "./routes/index.js";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/error.js";

export const app = express();

app.use(cors({ origin: env.corsOrigin.split(",").map((item) => item.trim()).filter(Boolean), credentials: true }));
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true, limit: "5mb" }));
app.use("/api", routes);
app.use(errorHandler);

