const mongoose = require("mongoose");
require("dotenv").config();
const mongourl = process.env.MONGODB_URI;

mongoose
  .connect(mongourl, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log("Database Connected..");
  })
  .catch((error) => {
    console.log("Database Not Connected", error);
  });
