exports.notFound = function notFound(req, res, next) {
  const error = new Error("The page you requested could not be found.");
  error.status = 404;
  next(error);
};

exports.errorHandler = function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  console.error(error);
  const status = error.status || 500;
  const message =
    status === 500 ? "Something went wrong. Please try again." : error.message;

  if (req.originalUrl.startsWith("/api/")) {
    return res.status(status).json({ message });
  }

  res.status(status).render("404", {
    title: status === 404 ? "Page not found" : "Something went wrong",
    errorMessage: message
  });
};
