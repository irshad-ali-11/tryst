const express = require("express");
const validator = require("validator");
const authRouter = express.Router();
const { validateSingup } = require("../utils/validator");
const { User } = require("../models/user.js");
const bcrypt = require("bcrypt");
const {
   loginLimiter,
   singupLimiter,
} = require("../middlewares/rate-limiter.js");

authRouter.post("/singup", singupLimiter, async (req, res) => {
   try {
      validateSingup(req);
      const { firstName, lastName, emailId, password } = req.body;
      const allReadyExistsUser = await User.findOne({ emailId: emailId });
      if (allReadyExistsUser) {
         throw new Error("Email address is already registered...");
      }
      const passwordHash = await bcrypt.hash(password, 10);
      console.log("here");
      const user = new User({
         firstName,
         lastName,
         emailId,
         password: passwordHash,
      });
      await user.save();
      res.json({
         message: "user added successfully",
         data: user,
      });
   } catch (err) {
      res.status(400).json({
         message: err.message,
      });
   }
});

authRouter.post("/login", loginLimiter, async (req, res) => {
   try {
      const { emailId, password } = req.body;
      if (!validator.isEmail(emailId)) {
         return res.status(404).json({
            message: "Invalid emailId..",
         });
      }
      const user = await User.findOne({ emailId: emailId });
      if (!user) {
         return res.status(404).json({
            message: "user not found",
         });
      }
      const isLogin = await user.isValidatePassword(password);
      if (!isLogin) {
         return res.status(401).json({
            message: "Invalid Password",
         });
      }
      const token = await user.getJWT();
      res.cookie("token", token, { httpOnly: true, signed: true }).json({
         message: "Login successfully!!!!",
         user,
      });
   } catch (err) {
      res.status(400).json({
         messaage: err.message,
      });
   }
});

authRouter.post("/logout", (req, res) => {
   res.clearCookie("token", null, { path: "/" }).json({
      message: "Logout successfully",
   });
});

authRouter.get("/healt", (req, res) => {
   res.status(200).json({
      message: "Route is healty",
   });
});

module.exports = { authRouter };
