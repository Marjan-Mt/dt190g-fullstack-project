import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cors from "cors";
import session from "express-session";

import patientsRoute from "./routes/patients.js";
import vitalsRoute from "./routes/vitals.js";
import authRoute from "./routes/auth.js";
import monitorRoute from "./routes/monitor.js";

dotenv.config();

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

const allowedOrigins = [
  "http://localhost:4200",
  process.env.FRONTEND_ORIGIN,
].filter(Boolean);

app.use(
  cors({
    origin(origin, cb) {
      if (!origin) return cb(null, true);
      if (allowedOrigins.includes(origin)) return cb(null, true);
      return cb(new Error("CORS blocked: " + origin));
    },
    credentials: true,
  })
);

const isProd = process.env.NODE_ENV === "production";

app.set("trust proxy", 1);
app.use(
  session({
    secret: process.env.SESSION_SECRET || "dev_secret_change_me",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
    },
  })
);


app.use("/api/v1", authRoute);
app.use("/api/v1/patients", patientsRoute);
app.use("/api/v1/vitals", vitalsRoute);
app.use("/api/v1/monitor", monitorRoute);

app.get("/api/v1/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "Backend is running!" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
