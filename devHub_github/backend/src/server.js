// src/server.js
import http from "http";
import { attachChatSocket } from "./modules/chats/chat.socket.js";
import app from "./app.js";
import { connectMongo } from "./db/mongo.js";

const PORT = process.env.PORT || 8080;

const startServer = async () => {
  try {
    await connectMongo(); // Connect to MongoDB Atlas first

    const server = http.createServer(app);

    attachChatSocket(server);
  server.listen(PORT, () => {
      console.log(`🚀 DevHub backend running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Failed to start server:", err.message);
    process.exit(1);
  }
};

startServer();



