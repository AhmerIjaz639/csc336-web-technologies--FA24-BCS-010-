const jwt = require("jsonwebtoken");
const config = require("config");

function readToken(req, res) {
  const token = req.get("x-auth-token");
  if (!token) {
    res.status(401).json({ message: "Authentication token required." });
    return null;
  }

  try {
    const payload = jwt.verify(token, config.get("jwtSecret"));
    if (!payload.user || typeof payload.user.id !== "string") {
      res.status(401).json({ message: "Authentication token is invalid or expired." });
      return null;
    }
    return payload.user;
  } catch {
    res.status(401).json({ message: "Authentication token is invalid or expired." });
    return null;
  }
}

exports.requireUser = function requireUser(req, res, next) {
  const user = readToken(req, res);
  if (!user) return;
  req.apiUser = user;
  next();
};

exports.requireAdmin = function requireAdmin(req, res, next) {
  const user = readToken(req, res);
  if (!user) return;
  if (user.role !== "admin") {
    return res.status(403).json({ message: "Administrator access required." });
  }
  req.apiUser = user;
  next();
};
