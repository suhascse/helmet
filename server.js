const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // ✅ allow all Flutter clients
  },
});

// Store connected users: { socketId: {name, id, phone, etc.} }
let connectedUsers = {};

io.on("connection", (socket) => {
  console.log("✅ A user connected:", socket.id);

  // 🔹 Register user when they login/submit details
  socket.on("registerUser", (data) => {
    connectedUsers[socket.id] = data;
    console.log("🟢 User Registered:", data);
  });

  // 🔹 Accident detected (from ESP32 → Flutter → Server)
socket.on("accidentDetected", (data) => {
  console.log("⚠️ Accident Detected:", data);

  // ✅ Broadcast the received data exactly as it is
  io.emit("accidentDetected", data);
});


 

  // 🔹 Acknowledgement received (from Flutter → Server)
  socket.on("acknowledgement", (data) => {
    console.log("✅ Acknowledgement Received:", data);

    const ack = {
      helmetId: data.helmetId || "Unknown",
      message: data.message || "User confirmed safe",
      timestamp: new Date().toISOString(),
    };

    // Broadcast acknowledgement to all connected clients
    io.emit("acknowledgement", ack);
  });

  // 🔹 Handle disconnection
  socket.on("disconnect", () => {
    console.log("❌ User disconnected:", socket.id);
    delete connectedUsers[socket.id];
  });
});

server.listen(3000, () => {
  console.log("🚀 Server running on http://localhost:3000");
});
