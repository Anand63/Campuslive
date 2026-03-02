const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const cors = require("cors");
const { readdirSync } = require("fs");
const connectDb = require("./lib/connection");
const morgan = require("morgan");

const app = express();
const port = process.env.PORT || 8000;

connectDb();

app.use(morgan("dev"));
app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5174", process.env.CLIENT_URL],
    credentials: true,
  })
);
app.use(express.json());

readdirSync("./routes").map((route) =>
  app.use("/api", require(`./routes/${route}`))
);

app.listen(port, () => console.log(`Server is running on port ${port}`));

process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err.message);
});
