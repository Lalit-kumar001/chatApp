const Message = require("../models/messageModel");
const User = require("../models/userModel");
const Chat = require("../models/chatModel");

// ✅ Send message (1-to-1 or group)

// const sendMessage = async (req, res) => {
//   try {
//     const { content, chatId } = req.body;
//     const senderId = req.user?.id;

//     if (!content || !chatId || !senderId) {
//       return res.status(400).send("Missing fields");
//     }

//     // Step 1: Create the message
//     const newMessage = await Message.create({
//       sender: senderId,
//       content,
//       chat: chatId,
//     });

//     // Step 2: Populate manually using findById
//     const fullMessage = await Message.findById(newMessage._id)
//       .populate("sender", "name email profilePic")
//       .populate("chat")
//       .populate({
//         path: "chat.users",
//         select: "name email profilePic",
//       });

//     res.status(200).json(fullMessage);
//   } catch (error) {
//     console.error("❌ Error in sendMessage:", error);
//     res.status(500).send("Message sending failed");
//   }
// };
const sendMessage = async (req, res) => {
  try {
    const { content, chatId } = req.body;
    const senderId = req.user?.id;

    if (!content || !chatId || !senderId) {
      return res.status(400).send("Missing fields");
    }

    const newMessage = await Message.create({
      sender: senderId,
      content,
      chat: chatId,
    });

    const fullMessage = await Message.findById(newMessage._id)
      .populate([
        { path: "sender", select: "name email profilePic" },
        {
          path: "chat",
          populate: {
            path: "users",
            select: "name email profilePic",
          },
        },
      ]);

    res.status(200).json(fullMessage);
  } catch (error) {
    console.error("❌ Error in sendMessage:", error);
    res.status(500).send("Message sending failed");
  }
};



// ✅ Get all messages of a chat
const getMessages = async (req, res) => {
  const { chatId } = req.params;

  try {
    const messages = await Message.find({ chat: chatId })
      .populate("sender", "name email profilePic")
      .populate("chat");

    res.status(200).json(messages);
  } catch (error) {
    res.status(500).send("Failed to fetch messages");
  }
};

module.exports = { sendMessage, getMessages };
