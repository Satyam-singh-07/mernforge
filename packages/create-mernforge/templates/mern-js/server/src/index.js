import express from "express";

const app = express();

const PORT = process.env.PORT || 5000;

app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "MernForge backend is running",
  });
});

// Handle application errors
app.use((err, req, res, next) => {
  console.error(err);

  if (res.headersSent) {
    return next(err);
  }

  const statusCode =
    Number.isInteger(err.status) && err.status >= 400 && err.status <= 599
      ? err.status
      : 500;

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 400
        ? "Invalid JSON request body"
        : "Internal server error",
  });
});
