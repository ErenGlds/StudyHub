import "dotenv/config";
import process from "node:process";
import express from "express";
import cors from "cors";
import "./db.js";
import { requireAuth } from "./middleware/auth.js";
import authRouter from "./routes/auth.js";
import coursesRouter from "./routes/courses.js";
import assessmentsRouter from "./routes/assessments.js";
import gpaRouter from "./routes/gpa.js";
import deadlinesRouter from "./routes/deadlines.js";
import studySessionsRouter from "./routes/studySessions.js";
import statsRouter from "./routes/stats.js";

const PORT = Number(process.env.PORT) || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error(
    "JWT_SECRET is missing or shorter than 32 characters. Set it in server/.env.",
  );
  process.exit(1);
}

const app = express();

app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/courses", requireAuth, coursesRouter);
app.use("/api/assessments", requireAuth, assessmentsRouter);
app.use("/api/gpa", requireAuth, gpaRouter);
app.use("/api/deadlines", requireAuth, deadlinesRouter);
app.use("/api/study-sessions", requireAuth, studySessionsRouter);
app.use("/api/stats", requireAuth, statsRouter);

app.use("/api", (req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body is not valid JSON" });
  }
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
