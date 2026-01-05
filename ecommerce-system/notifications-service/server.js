const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const logger = require("./utils/logger");
require("dotenv").config();

const notificationRoutes = require("./routes/notifications");
const { verifyToken } = require("./middleware/auth");

const { requestLogger } = require('./middleware/logging');

const app = express();
const PORT = process.env.PORT || 4003;

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
});

app.use(limiter);

// Middleware
app.use(requestLogger);
app.use(cors());
app.use(express.json());

// Routes - protected by JWT authentication
app.use("/api/notifications", verifyToken, notificationRoutes);

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    timestamp: new Date().toISOString(),
    service: "notifications-service",
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error(`${req.method} ${req.url} - ${err.message}`, {
    error: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });
  
  res.status(500).json({ error: "Something went wrong!" });
});

// Connect to MongoDB and start server
mongoose
  .connect(
    process.env.MONGODB_URI || "mongodb://localhost:27017/notificationsdb",
    {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }
  )
  .then(() => {
    logger.info("Connected to MongoDB for notifications service");
    app.listen(PORT, () => {
      logger.info(`Notifications service running on port ${PORT}`);
    });
  })
  .catch((error) => {
    logger.error("Error connecting to MongoDB:", error);
  });
