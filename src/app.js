require("dotenv").config();
const express = require("express");
const { connectDb } = require("./config/database.js");
const cookieParser = require("cookie-parser");
const app = express();
const { authRouter } = require("./routers/auth.js");
const { profileRouter } = require("./routers/profile.js");
const { requestRouter } = require("./routers/request.js");
const { userRouter } = require("./routers/user");
const cors = require("cors");
const http = require("node:http");
const initializeSocket = require("./utils/socket.js");
const { chatRouter } = require("./routers/chat.js");
app.use(
   cors({
      origin: "http://localhost:5173",
      credentials: true,
   }),
);
app.use(express.json());
app.use(cookieParser(process.env.Cookie_Parser_Secret));
app.use("/api/v1/", authRouter);
app.use("/api/v1/", profileRouter);
app.use("/api/v1/", requestRouter);
app.use("/api/v1/", userRouter);
app.use("/api/v1/", chatRouter);

const server = http.createServer(app);

initializeSocket(server);

connectDb()
   .then(() => {
      server.listen(process.env.PORT || 8080, () => {
         console.log(`Server Start at ${process.env.PORT}`);
      });
   })
   .catch(() => {
      console.log("database can not connect ...");
   });
