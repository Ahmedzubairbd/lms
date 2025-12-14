const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./models");
const routes = require("./routes");

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging in development
if (process.env.NODE_ENV === "development") {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
  });
}

// API Routes
app.use("/api", routes);

// Welcome route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to School Management System API",
    version: "1.0.0",
    endpoints: {
      auth: "/api/  ",
      users: "/api/users",
      students: "/api/students",
      classes: "/api/classes",
      academic: "/api/academic",
      health: "/api/health",
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

// Database sync and server start
const startServer = async () => {
  try {
    // Test database connection
    await db.sequelize.authenticate();
    console.log("✅ Database connection established successfully.");

    // Sync models (in development, you might use { alter: true })
    await db.sequelize.sync({ alter: process.env.NODE_ENV === "development" });
    console.log("✅ Database models synchronized.");

    // Seed roles if they don't exist
    const roles = [
      { name: "admin", description: "System Administrator with full access" },
      {
        name: "dos",
        description: "Director of Studies - Academic oversight and can teach",
      },
      {
        name: "class_teacher",
        description: "Class Teacher - Manages one class and can teach subjects",
      },
      { name: "teacher", description: "Teacher - Teaches assigned subjects" },
      {
        name: "student",
        description: "Student - Views own academic information",
      },
      { name: "parent", description: "Parent - Views children's information" },
    ];
    for (const role of roles) {
      await db.Role.findOrCreate({
        where: { name: role.name },
        defaults: {
          name: role.name,
          description: role.description,
        },
      });
    }
    console.log("✅ Default roles created (including DOS and Class Teacher).");

    // Start server
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`API available at http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error("❌ Unable to start server:", error);
    process.exit(1);
  }
};

startServer();
