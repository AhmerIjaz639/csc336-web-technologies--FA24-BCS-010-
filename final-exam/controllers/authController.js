const bcrypt = require("bcryptjs");
const User = require("../models/User");

function regenerateSession(req) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => (error ? reject(error) : resolve()));
  });
}

function safeNextPath(candidate) {
  return typeof candidate === "string" &&
    candidate.startsWith("/") &&
    !candidate.startsWith("//")
    ? candidate
    : "/";
}

exports.registerPage = function registerPage(req, res) {
  res.render("auth/register", { title: "Create your account" });
};

exports.register = async function register(req, res) {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body.password === "string" ? req.body.password : "";

  if (
    !name ||
    name.length > 80 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    password.length < 8
  ) {
    req.flash("error", "Enter your name and email, and use a password with at least 8 characters.");
    return res.redirect("/auth/register");
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      req.flash("error", "An account with that email already exists.");
      return res.redirect("/auth/register");
    }
    await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 12)
    });
    req.flash("success", "Your account is ready. Sign in to continue.");
    res.redirect("/auth/login");
  } catch (error) {
    if (error.code === 11000) {
      req.flash("error", "An account with that email already exists.");
      return res.redirect("/auth/register");
    }
    throw error;
  }
};

exports.loginPage = function loginPage(req, res) {
  res.render("auth/login", {
    title: "Sign in",
    nextPath: safeNextPath(req.query.next)
  });
};

exports.login = async function login(req, res) {
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body.password === "string" ? req.body.password : "";
  const nextPath = safeNextPath(req.body.next);
  const user = email ? await User.findOne({ email }) : null;

  if (!user || !(await bcrypt.compare(password, user.password))) {
    req.flash("error", "Email or password is incorrect.");
    return res.redirect(`/auth/login?next=${encodeURIComponent(nextPath)}`);
  }

  await regenerateSession(req);
  req.session.flash = { success: [], error: [] };
  req.session.user = {
    _id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role
  };
  req.flash("success", `Welcome back, ${user.name}.`);
  res.redirect(nextPath);
};

exports.logout = function logout(req, res, next) {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie("nike.sid");
    res.redirect("/");
  });
};
