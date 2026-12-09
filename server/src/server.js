import "dotenv/config";
import express from "express";
import { authRouter } from "./routes/authRoutes.js";
import { db } from "./config/db.js";
const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({ message: "backend is running" });
});

//authRoutes
app.use("/api/auth", authRouter);

const port = process.env.PORT || 5000;
const serverStart = async () => {
  try {
    await db();
    app.listen(port, () => {
      console.log(`http://localhost:${port}`);
    });
  } catch (error) {
    console.log("Server failed:", error.message);
    process.exit(1);
  }
};
serverStart();
