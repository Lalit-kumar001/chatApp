const mongoose = require("mongoose");
const Chat = require("../models/chatModel");
const User = require("../models/userModel");

// // Access or create 1-on-1 chat
// const accessChat = async (req, res) => {
//   const { userId } = req.body;
//   console.log("Logged in user:", req.user._id);
//   console.log("Other user (from body):", userId);

//   if (!userId) return res.sendStatus(400);

//   let chat = await Chat.findOne({
//     isGroupChat: false,
//     users: { $all: [req.user._id, userId] },
//   }).populate("users", "-password");


//   console.log("chat found:", chat.length);

//   if (chat) return res.send(chat);

//   // Create new chat
//   const newChatData = {
//     chatName: "sender",
//     isGroupChat: false,
//     users: [req.user._id, userId],
//   };

//   let newChat = await Chat.create(newChatData);

//   newChat = await Chat.findById(newChat._id).populate("users", "-password");

//   return res.status(200).send(newChat);
// };

// // Fetch all chats of logged-in user
// const fetchChats = async (req, res) => {
//   const currentUserId = req.user._id;

//   try {
//     const chats = await Chat.find({ users: { $in: [currentUserId] } })
//       .populate("users", "-password")
//       .populate("groupAdmin", "-password")
//       .populate("latestMessage")
//       .sort({ updatedAt: -1 });

//     res.status(200).send(chats);
//   } catch (error) {
//     res.status(500).send("Failed to fetch chats");
//   }
// };

// // Create a new group chat
// const createGroupChat = async (req, res) => {
//   const currentUserId = req.user._id;
//   const { name, users } = req.body;

//   if (!users || !name) return res.status(400).send("All fields required");

//   try {
//     const groupChat = await Chat.create({
//       chatName: name,
//       users: [...users, currentUserId],
//       isGroupChat: true,
//       groupAdmin: currentUserId,
//     });

//     const fullGroup = await Chat.findById(groupChat._id)
//       .populate("users", "-password")
//       .populate("groupAdmin", "-password");

//     res.status(200).send(fullGroup);
//   } catch (error) {
//     res.status(500).send("Group creation failed");
//   }
// };

// // Add a user to a group chat
// const addToGroup = async (req, res) => {
//   const { chatId, userIdToAdd } = req.body;

//   try {
//     const updatedChat = await Chat.findByIdAndUpdate(
//       chatId,
//       { $addToSet: { users: userIdToAdd } },
//       { new: true }
//     )
//       .populate("users", "-password")
//       .populate("groupAdmin", "-password");

//     res.status(200).send(updatedChat);
//   } catch (error) {
//     res.status(500).send("Failed to add user to group");
//   }
// };

// module.exports = {
//   accessChat,
//   fetchChats,
//   createGroupChat,
//   addToGroup,
// };

// Access one-to-one chat

// const accessChat = async (req, res) => {
//   const { userId } = req.body;

//   if (!userId) return res.status(400).send("UserId param missing");

//   try {
//     const loggedInId = req.user._id.toString();  // logged-in user
//     const targetId = userId.toString();          // target user

//     // Step 1: Check if chat exists with both users
//     let chat = await Chat.findOne({
//       isGroupChat: false,
//       users: { $all: [loggedInId, targetId] },
//     });

//     if (chat) {
//       // populate only after making sure `chat` exists
//       chat = await Chat.findById(chat._id)
//         .populate("users", "-password")
//         .populate("latestMessage");

//       return res.status(200).send(chat);
//     }

//     // Step 2: If chat doesn't exist, create it
//     const newChatData = {
//       chatName: "sender",
//       isGroupChat: false,
//       users: [loggedInId, targetId],
//     };

//     const newChat = await Chat.create(newChatData);

//     const fullChat = await Chat.findById(newChat._id)
//       .populate("users", "-password");

//     return res.status(200).send(fullChat);
//   } catch (err) {
//     console.error("❌ accessChat error:", err.message);
//     return res.status(500).send("Something went wrong in accessChat");
//   }
// };

//   const { userId } = req.body;

//   if (!userId) return res.status(400).send("UserId missing hai");

//   const loggedInUserId = req.user._id;

//   console.log("Target User:", userId);
//   console.log("Logged-in User:", loggedInUserId);

//   try {
//     // ✅ Pehle check kar ki dono users DB mein hain ya nahi
//     const targetUser = await User.findById(userId);
//     const currentUser = await User.findById(loggedInUserId);

//     if (!targetUser || !currentUser) {
//       console.log("❌ Koi ek user DB mein nahi mila");
//       return res.status(404).send("User not found");
//     }

//     // ✅ Ab Chat find kar
//     let chat = await Chat.findOne({
//       isGroupChat: false,
//       users: { $all: [userId, loggedInUserId] },
//     })
//       .populate("users", "-password")
//       .populate("latestMessage");

//     if (chat) {
//       chat = await User.populate(chat, {
//         path: "latestMessage.sender",
//         select: "firstname avatar email",
//       });

//       console.log("✅ Chat mila, users length:", chat.users.length);
//       return res.status(200).send(chat);
//     }

//     // ✅ Agar nahi mila to naya chat create kar
//     const newChat = await Chat.create({
//       chatName: "sender",
//       isGroupChat: false,
//       users: [loggedInUserId, userId],
//     });

//     const fullChat = await Chat.findById(newChat._id).populate("users", "-password");

//     console.log("🆕 Naya chat ban gaya, users length:", fullChat.users.length);
//     return res.status(200).send(fullChat);
//   } catch (err) {
//     console.error("❌ Error aaya:", err);
//     return res.status(500).send("Server error");
//   }
// };




// Get all chats for logged-in user


// mere pass body me chatid aa rahi hai chat par click karne se direct 



//seperate controller banana hai inka mujhe 
const accessChat = async (req, res) => {
  const { userId } = req.body;
  // (agar chat already hai to chat id aayegi isme nahi to wo user id jiske sath create karni h)

  if (!userId) return res.sendStatus(400);
let chat = await Chat.findById(userId).populate("users", "-password");


  if (chat) return res.send(chat);

  // Create new chat

  // check ischat already?
   let chatt = await Chat.findOne({
      isGroupChat: false,
      users: { $all: [userId, req.user._id] },
    }).populate("users", "-password").populate("latestMessage");

    if(chatt){
       return res.status(200).send(chatt);
    }
  const newChatData = {
    chatName: "sender",
    isGroupChat: false,
    users: [req.user._id, userId],
  };

  let newChat = await Chat.create(newChatData);

  newChat = await Chat.findById(newChat._id).populate("users", "-password");

  return res.status(200).send(newChat);
};




// Make sure to export your controller function
module.exports = { accessChat }; // Or however you export your controllers


const fetchChats = async (req, res) => {
  try {
    const chats = await Chat.find({ users: { $in: [req.user._id] } })
      .populate("users", "-password")
      .populate("groupAdmin", "-password")
      .populate("latestMessage")
      .sort({ updatedAt: -1 });

    res.status(200).send(chats);
  } catch (error) {
    console.error("❌ Fetch chats failed:", error);
    res.status(500).send("Failed to fetch chats");
  }
};

// Create group chat
const createGroupChat = async (req, res) => {
  const { name, users } = req.body;
  const currentUserId = req.user._id;

  if (!name || !users) return res.status(400).send("All fields required");

  try {
    const groupChat = await Chat.create({
      chatName: name,
      users: [...users, currentUserId],
      isGroupChat: true,
      groupAdmin: currentUserId,
    });

    const fullGroup = await Chat.findById(groupChat._id)
      .populate("users", "-password")
      .populate("groupAdmin", "-password");

    res.status(200).send(fullGroup);
  } catch (error) {
    console.error("❌ Group creation failed:", error);
    res.status(500).send("Group creation failed");
  }
};

// Add user to group chat
const addToGroup = async (req, res) => {
  const { chatId, userIdToAdd } = req.body;

  try {
    const updatedChat = await Chat.findByIdAndUpdate(
      chatId,
      { $addToSet: { users: userIdToAdd } },
      { new: true }
    )
      .populate("users", "-password")
      .populate("groupAdmin", "-password");

    res.status(200).send(updatedChat);
  } catch (error) {
    console.error("❌ Add to group failed:", error);
    res.status(500).send("Failed to add user to group");
  }
};

module.exports = {
  accessChat,
  fetchChats,
  createGroupChat,
  addToGroup,
};
