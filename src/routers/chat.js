const express = require("express");
const { userAuth } = require("../middlewares/userAuth");
const { Chat } = require("../models/chat");

const chatRouter = express.Router();

chatRouter.get("/chat/:chatWithId", userAuth, async (req, res) => {
   const userId = req.user._id;
   const { chatWithId } = req.params;

   let chat = await Chat.findOne({
      participants: { $all: [userId, chatWithId] },
   }).populate({
      path: "messages.senderId",
      select: "firstName lastName",
   });

   if (!chat) {
      chat = new Chat({
         participants: [userId, chatWithId],
         messages: [],
      });
   }

   res.status(200).json({
      message: "chat fetch successfully!!!",
      chat,
   });
});
module.exports = { chatRouter };
