exports.ensureAuthenticated = function ensureAuthenticated(req, res, next) {
  if (req.session.user) return next();
  req.flash("error", "Please sign in to continue.");
  res.redirect(`/auth/login?next=${encodeURIComponent(req.originalUrl)}`);
};

exports.ensureAdmin = function ensureAdmin(req, res, next) {
  if (req.session.user && req.session.user.role === "admin") return next();
  req.flash("error", "This area is for store administrators.");
  res.redirect("/auth/login");
};
