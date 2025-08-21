// const express = require('express')
// const cors = require("cors")
// require("dotenv").config();
// const db = require('./config/mongoose');
// const { Server} = require("socket.io")

// const app = express();
// const port = 5000;

// // allow front end request 

// app.use(cors())
// app.use(express.json({ limit: "50mb" }));
// app.use(express.urlencoded({ extended: true, limit: "50mb" }));
// app.use('/api/user',require('./Routes/userRoutes'));
// app.use('/api/message',require('./Routes/messageRoutes'));
// app.use('/api/chat',require('./Routes/chatRoutes'));

// // start the server with app.listen 
// const server = app.listen(port,()=>{
//     console.log(`server is running on localhost ${port}`)
// })

// // attach socket.io to this server 

// // a) Hum ek new socket.io server instance bana rahe hain.

// // b) server ka matlab hai — app.listen() se banaya hua HTTP server.

// // c) Iska matlab: hum Socket.IO ko Express server ke saath bind kar rahe hain, taa ki Socket.IO usi port par kaam kare.

// // d) Ye cors ka option Socket.IO ke liye hai (alag hota hai Express wale cors() middleware se).

// // e) Ye batata hai ki kaunse frontend domain se socket connection allow hai.


// const io = new Server(server,{
//     cors:{
//         pingTimeout: 60000,
//         origin: "http://localhost:3000", // your frontend origin
//         methods: ["GET", "POST"],
//     }
// });

// // OVERALL FLOW
// // User frontend pe login karta hai → server ko apna userId bhejta hai.

// // Server user ko ek unique Socket.IO room me join kara deta hai (userId ke naam se).

// // Jab user message bhejta hai:

// // Agar 1-to-1 message hai → server sirf receiver ke userId wale room me message bhejta hai.

// // Agar group chat hai → server sab users ko message bhejta hai room ke through.

// io.on("connection", (socket) => {
//   console.log("✅ User connected:", socket.id);

//   // 1. Setup personal user room

// //   🧠 Explanation:

// //a) setup event frontend se trigger hota hai jab user login karta hai.

// //b) socket.join(userId) — isse user ka apna personal room ban jaata hai.

// //c) Ab backend is user ko kabhi bhi message bhej sakta hai using io.to(userId).emit(...)
//   socket.on("setup", (userId) => {
//     socket.join(userId);
//     socket.emit("connected");
//     console.log(`🧑‍💻 User ${userId} joined their personal room`);
//   });


// // 🧠 Explanation:

// // Group chats ke liye roomId alag hota hai.

// // Jaise: "group-123" ya "project-team" etc.

// // Har group ke members uss room me join karte hain.

// // Server fir io.to(roomId).emit(...) se group broadcast karta hai.


//   // 2. Join group chat
//   socket.on("join chat", (roomId) => {
//     socket.join(roomId);
//     console.log(`👥 User joined group chat room: ${roomId}`);
//   });

//   // 3. New message handling
//   socket.on("new message", (newMessageReceived) => {
//     const chat = newMessageReceived.chat;

//     if (!chat.users) return console.log("❌ chat.users not defined");

//     chat.users.forEach((user) => {
//       if (user._id === newMessageReceived.sender._id) return;

//       io.to(user._id).emit("message received", newMessageReceived);
//     });
//   });

//   // ✅ Correct disconnect handling
//   socket.on("disconnect", () => {
//     console.log("⚠️ USER DISCONNECTED:", socket.id);
//   });
// });
const express = require('express');
const cors = require("cors");
require("dotenv").config();
const db = require('./config/mongoose');
const { Server } = require("socket.io");

const app = express();
const port = 5000;

// allow front end request 
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use('/api/user', require('./Routes/userRoutes'));
app.use('/api/message', require('./Routes/messageRoutes'));
app.use('/api/chat', require('./Routes/chatRoutes'));

// start the server with app.listen 
const server = app.listen(port, () => {
  console.log(`server is running on localhost ${port}`);
});

// attach socket.io to this server 
const io = new Server(server, {
  cors: {
    pingTimeout: 60000,
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  }
});

// socket.io logic
io.on("connection", (socket) => {
  console.log("✅ User connected:", socket.id);

  // Setup personal room for user
  socket.on("setup", (userId) => {
    socket.join(userId);
    socket.emit("connected");
    console.log(`🧑‍💻 User ${userId} joined their personal room`);
  });

  // Join group or private chat room
  socket.on("join chat", (roomId) => {
    socket.join(roomId);
    console.log(`👥 User joined chat room: ${roomId}`);
  });

  // ✅ Typing indicator handlers
  socket.on("typing", (roomId) => {
    socket.in(roomId).emit("typing", roomId);
  });

  socket.on("stop typing", (roomId) => {
    socket.in(roomId).emit("stop typing", roomId);
  });

  // Message handling
  socket.on("new message", (newMessageReceived) => {
    const chat = newMessageReceived.chat;

    if (!chat.users) return console.log("❌ chat.users not defined");

    chat.users.forEach((user) => {
      if (user._id === newMessageReceived.sender._id) return;

      io.to(user._id).emit("message received", newMessageReceived);
    });
  });

  // Disconnect
  socket.on("disconnect", () => {
    console.log("⚠️ USER DISCONNECTED:", socket.id);
  });
});
