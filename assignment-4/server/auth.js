const jwt = require("jsonwebtoken");

const jwtSecret = process.env.JWT_SECRET || "local-development-secret-change-before-deploying";

function requireAuth(req, res, next) {
  const token = req.get("x-auth-token");
  if (!token) {
    return res.status(401).json({ message: "Please sign in before placing an order." });
  }

  try {
    const payload = jwt.verify(token, jwtSecret);
    if (typeof payload.userId !== "string") {
      return res.status(401).json({ message: "The login token is invalid or expired." });
    }
    req.userId = payload.userId;
    return next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "The login token is invalid or expired." });
    }
    return next(error);
  }
}

module.exports = { jwtSecret, requireAuth };
