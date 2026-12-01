const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Checks the "Authorization: Bearer <token>" header and puts the logged-in user into req.user.
// Every error answers 401 - the frontend then logs the user out and asks to log in again.
const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    // "Bearer null" / "Bearer undefined" = the browser had no token saved
    if (!token || token === "null" || token === "undefined") {
      return res.status(401).json({
        message: "Not authorized, please log in",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = await User.findById(decoded.id).select("-password");

    if (!req.user) {
      return res.status(401).json({
        message: "Account not found, please log in again",
      });
    }

    next();
  } catch (error) {
    return res.status(401).json({
      message:
        error.name === "TokenExpiredError"
          ? "Session expired, please log in again"
          : "Not authorized, token failed",
    });
  }
};

module.exports = { protect };
