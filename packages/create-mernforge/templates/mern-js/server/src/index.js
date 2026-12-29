import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import express from "express";
import connectDB from "./config/db.js";
import mongoose from "mongoose"

// Always load .env from the server directory,
// regardless of where npm run dev is executed.
dotenv.config({
  path: fileURLToPath(new URL("../.env", import.meta.url)),
});

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "MernForge backend is running",
  });
});

// Check whether the application and database are ready
app.get("/api/health/ready", (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;

  res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    message: databaseConnected
      ? "Application is ready"
      : "Database connection unavailable",
    database: databaseConnected ? "connected" : "disconnected",
  });
});

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`MernForge server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exitCode = 1;
  }
};

startServer();