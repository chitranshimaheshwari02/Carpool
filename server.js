require("dotenv").config();
const http = require("http");

const connectDB = require("./src/config/db");
const app = require("./src/app");
const { initSocket } = require("./src/socket");

const PORT = process.env.PORT || 5000;
const ENV = process.env.NODE_ENV || "development";

const startServer = async () => {
  try {
    await connectDB().catch(err => {
      console.error("\n⚠️  WARNING: Database connection failed during startup!");
      console.error("👉 Please ensure your current IP is whitelisted on MongoDB Atlas Network Security settings.");
      console.error("👉 If deploying to Render, ensure IP whitelist is set to '0.0.0.0/0' (allow from anywhere).\n");
    });
    
    const server = http.createServer(app);
    initSocket(server);
    server.listen(PORT, () => {
      console.log(`🚀 Server running in ${ENV} mode on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed because of critical error:", error);
    process.exit(1);
  }
};

startServer();
