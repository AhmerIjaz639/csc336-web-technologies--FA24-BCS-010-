require("dotenv").config();

const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const flash = require("connect-flash");
const mongoose = require("mongoose");
const path = require("path");

const apiRoutes = require("./routes/api");
const storefrontRoutes = require("./routes/storefront");
const authRoutes = require("./routes/auth");
const cartRoutes = require("./routes/cart");
const checkoutRoutes = require("./routes/checkout");
const accountRoutes = require("./routes/account");
const adminRoutes = require("./routes/admin");
const viewLocals = require("./middlewares/viewLocals");
const logger = require("./middlewares/logger");
const csrf = require("./middlewares/csrf");
const { notFound, errorHandler } = require("./middlewares/errors");

function createApp() {
  const app = express();
  const publicDirectory = path.join(__dirname, "public");

  app.locals.cartCount = 0;
  app.locals.flash = { success: [], error: [] };
  app.locals.categories = [];
  app.locals.user = null;

  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "views"));
  app.set("layout", "layout");
  app.use(expressLayouts);

  app.use(express.urlencoded({ extended: false, limit: "100kb" }));
  app.use(logger);
  app.use(express.static(publicDirectory));
  app.use(cookieParser());
  app.get("/favicon.ico", (req, res) => res.status(204).end());

  app.use(
    session({
      name: "nike.sid",
      secret: process.env.SESSION_SECRET || "local-development-session-secret",
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 1000 * 60 * 60
      }
    })
  );
  app.use(flash());

  app.use("/api", express.json({ limit: "100kb" }), apiRoutes);
  app.use(viewLocals);
  app.use(csrf.setToken);
  app.use(csrf.verifyToken);

  app.use("/", storefrontRoutes);
  app.use("/auth", authRoutes);
  app.use("/cart", cartRoutes);
  app.use("/checkout", checkoutRoutes);
  app.use("/account", accountRoutes);
  app.use(
    "/admin",
    (req, res, next) => {
      res.locals.layout = "admin-layout";
      next();
    },
    adminRoutes
  );

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

async function startServer() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    console.error("MONGO_URI is required. Add it to a .env file.");
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB");
    const port = Number(process.env.PORT) || 3000;
    const app = createApp();
    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Could not connect to MongoDB:", error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = createApp;
module.exports.startServer = startServer;
