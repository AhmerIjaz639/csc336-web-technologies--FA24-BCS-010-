const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const config = require("config");
const mongoose = require("mongoose");
const path = require("path");

const apiRoutes = require("./routes/api");
const storefrontRoutes = require("./routes/storefront");
const authRoutes = require("./routes/auth");
const cartRoutes = require("./routes/cart");
const checkoutRoutes = require("./routes/checkout");
const accountRoutes = require("./routes/account");
const adminRoutes = require("./routes/admin");
const flashMiddleware = require("./middlewares/flash");
const viewLocals = require("./middlewares/viewLocals");
const logger = require("./middlewares/logger");
const csrf = require("./middlewares/csrf");
const { notFound, errorHandler } = require("./middlewares/errors");

function createApp() {
  const app = express();
  const publicDirectory = path.join(__dirname, "public");
  const mongoClientPromise = Promise.resolve(mongoose.connection.getClient());

  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "views"));
  app.set("layout", "layout");
  app.use(expressLayouts);

  app.use(express.json({ limit: "100kb" }));
  app.use(express.urlencoded({ extended: false, limit: "100kb" }));
  app.use(cookieParser());
  app.use(express.static(publicDirectory));
  app.use(logger);
  app.get("/favicon.ico", (req, res) => res.status(204).end());

  app.use(
    session({
      name: "nike.sid",
      secret: config.get("sessionSecret"),
      resave: false,
      saveUninitialized: false,
      store: MongoStore.create({
        clientPromise: mongoClientPromise,
        collectionName: "sessions",
        ttl: 60 * 60 * 24 * 7
      }),
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 1000 * 60 * 60 * 24 * 7
      }
    })
  );

  app.use("/api", apiRoutes);
  app.use(flashMiddleware);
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

module.exports = createApp;
