const mongoose = require("mongoose");
const config = require("config");
const app = require("./app");

const port = config.get("port");

mongoose
  .connect(config.get("mongoURI"))
  .then(() => {
    console.log("MongoDB connected.");
    app.listen(port, () => {
      console.log(`Nike Store is running at http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Could not connect to MongoDB:", error.message);
    process.exitCode = 1;
  });
