exports.notFound = function notFound(req, res, next) {
  const error = new Error("The page you requested could not be found.");
  error.status = 404;
  next(error);
};

exports.errorHandler = function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  let status = error.status || 500;
  if (error.name === "ValidationError" || error.name === "CastError") status = 400;
  if (error.code === 11000) status = 409;
  if (error.code === "LIMIT_FILE_SIZE") status = 413;
  if (error.name === "MulterError" && status === 500) status = 400;
  if (status >= 500) console.error(error);
  const message =
    status === 500
      ? "Something went wrong. Please try again."
      : error.message || "The request could not be completed.";

  if (req.originalUrl.startsWith("/api/")) {
    return res.status(status).json({ message });
  }

  res.status(status).render("404", {
    title: status === 404 ? "Page not found" : status === 500 ? "Something went wrong" : "Please check your request",
    errorMessage: message
  });
};
