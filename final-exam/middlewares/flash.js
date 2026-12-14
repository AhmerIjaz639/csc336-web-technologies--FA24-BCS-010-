module.exports = function flashMiddleware(req, res, next) {
  if (!req.session.flash) {
    req.session.flash = { success: [], error: [] };
  }

  req.flash = function flash(type, message) {
    if (!["success", "error"].includes(type)) {
      throw new Error(`Unknown flash message type: ${type}`);
    }

    if (message !== undefined) {
      req.session.flash[type].push(message);
      return [];
    }

    const messages = req.session.flash[type];
    req.session.flash[type] = [];
    return messages;
  };

  res.locals.successMessages = req.flash("success");
  res.locals.errorMessages = req.flash("error");
  next();
};
