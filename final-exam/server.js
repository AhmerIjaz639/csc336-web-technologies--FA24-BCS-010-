const mongoose = require("mongoose");
const config = require("config");
const createApp = require("./app");

if (
  process.env.NODE_ENV === "production" &&
  (config.get("sessionSecret").startsWith("change-this-") ||
    config.get("jwtSecret").startsWith("change-this-"))
) {
  throw new Error("Set NIKE_SHOP_SESSION_SECRET and NIKE_SHOP_JWT_SECRET before production startup.");
}

const port = config.get("port");

mongoose
  .connect(config.get("mongoURI"))
  .then(() => {
    console.log("MongoDB connected.");
    const app = createApp();
    app.listen(port, () => {
      console.log(`Nike Store is running at http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Could not connect to MongoDB:", error.message);
    process.exitCode = 1;
  });
