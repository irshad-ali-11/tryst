const socket = require("socket.io");
const crypto = require("node:crypto");
const { Chat } = require("../models/chat");

const getSecretRoomToken = (userId, chatWithId) => {
   const roomId = [userId, chatWithId].sort().join("$");
   const roomToken = crypto.createHash("sha256").update(roomId).digest("hex");
   return roomToken;
};
const initializeSocket = (server) => {
   const io = socket(server, {
      cors: {
         origin: "http://localhost:5173",
      },
   });
   io.on("connection", (socket) => {
      //handle events
      socket.on("joinChat", ({ firstName, userId, chatWithId }) => {
         //generate unique roomId
         const roomToken = getSecretRoomToken(userId, chatWithId);
         socket.join(roomToken);
         console.log(firstName + " joined RoomId ->" + roomToken);
      });

      socket.on(
         "sendMessage",
         async ({ firstName, userId, chatWithId, text }) => {
            try {
               const roomToken = getSecretRoomToken(userId, chatWithId);

               //find Chat are exist or not
               let chat = await Chat.findOne({
                  participants: { $all: [userId, chatWithId] },
               });
               if (!chat) {
                  chat = new Chat({
                     participants: [userId, chatWithId],
                     messages: [],
                  });
               }
               chat.messages.push({
                  senderId: userId,
                  text,
               });
               await chat.save();
               io.to(roomToken).emit("receivedMessage", { firstName, text });
            } catch (error) {
               console.log(error);
            }
         },
      );
   });
};

module.exports = initializeSocket;
