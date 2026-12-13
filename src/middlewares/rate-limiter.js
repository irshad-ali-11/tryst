const rateLimite = require("express-rate-limit");

const loginLimiter = rateLimite({
   windowMs: 15 * 60 * 1000,
   limit: 5,
   standardHeaders: true,
   legacyHeaders: false,
   skipSuccessfulRequests: true,

   message: {
      success: false,
      message: "Too many login attempts. Try again later!!!!",
   },
});

const singupLimiter = rateLimite({
   windowMs: 60 * 60 * 1000,
   limit: 3,
   standardHeaders: true,
   legacyHeaders: false,
   skipSuccessfulRequests: true,

   message: {
      success: false,
      message: "Too many singup requests. Try again later!!!!",
   },
});

module.exports = { loginLimiter, singupLimiter };
