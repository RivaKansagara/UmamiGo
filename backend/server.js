require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { connectDB, getDbStatus } = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const customerRoutes = require("./routes/customerRoutes");
const adminRoutes = require("./routes/adminRoutes");
const uploadRoutes = require("./routes/uploadRoutes");

const app = express();
const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173")
  .split(",").map((origin) => origin.trim()).filter(Boolean);

app.disable("x-powered-by");
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS."));
  },
}));
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => res.send("Welcome to UmamiGo Backend!"));
app.get("/api/health", (_req, res) => {
  const connected = getDbStatus() === "Connected";
  res.status(200).json({
    success: true,
    message: "UmamiGo backend is running",
    database: { connected, state: connected ? "connected" : "disconnected" },
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes); // Compatibility routes for the original backend.
app.use("/api/customer", customerRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/uploads", uploadRoutes);

// Do not expose the upload directory as a public static directory.
app.use((error, _req, res, _next) => {
  const status = error.status || 500;
  res.status(status).json({
    success: false,
    message: status >= 500 ? "Internal server error." : error.message,
  });
});

const PORT = Number(process.env.PORT) || 5000;

function validateEnvironment() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be a random value of at least 32 characters.");
  }
  const encryptionKey = Buffer.from(process.env.TOTP_ENCRYPTION_KEY || "", "base64");
  if (encryptionKey.length !== 32) {
    throw new Error("TOTP_ENCRYPTION_KEY must be a base64-encoded 32-byte key.");
  }
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is required.");
}

async function startServer() {
  validateEnvironment();
  await connectDB();
  return app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  });
}

module.exports = { app, startServer };
