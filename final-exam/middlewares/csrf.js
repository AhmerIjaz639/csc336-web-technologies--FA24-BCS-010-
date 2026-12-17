const crypto = require("crypto");

function createToken(req) {
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString("hex");
  }
  return req.session.csrfToken;
}

exports.setToken = function setToken(req, res, next) {
  res.locals.csrfToken = createToken(req);
  next();
};

exports.verifyToken = function verifyToken(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  if (req.is("multipart/form-data")) return next();

  const expected = req.session.csrfToken;
  const supplied = req.get("x-csrf-token") || req.body._csrf;
  if (!expected || typeof supplied !== "string") {
    return res.status(403).render("404", {
      title: "Request expired",
      errorMessage: "Refresh the page and submit the form again."
    });
  }

  const expectedBuffer = Buffer.from(expected);
  const suppliedBuffer = Buffer.from(supplied);
  if (
    expectedBuffer.length !== suppliedBuffer.length ||
    !crypto.timingSafeEqual(expectedBuffer, suppliedBuffer)
  ) {
    return res.status(403).render("404", {
      title: "Request expired",
      errorMessage: "Refresh the page and submit the form again."
    });
  }
  next();
};
