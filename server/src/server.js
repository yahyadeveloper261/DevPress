import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { db } from "./config/db.js";
import { authRouter } from "./routes/authRoutes.js";
import { postRouter } from "./routes/postRoutes.js";
import { uploadRouter } from "./routes/uploadRoutes.js";
import { commentRouter } from "./routes/commentRoutes.js";
import { LikeRouter } from "./routes/likeRoutes.js";
import { bookmarkRouter } from "./routes/bookmarkRoutes.js";
import { followRouter } from "./routes/followRoutes.js";
import { adminRouter } from "./routes/adminRoutes.js";
const app = express();

app.use(
  cors({
    origin: process.env.FRONTED_URL,
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.status(200).json({ message: "backend is running" });
});

//authRoutes
app.use("/api/auth", authRouter);
//postRoutes
app.use("/api",postRouter)
//cloudinaryRoutes
app.use("/api/upload",uploadRouter)
//commetRoutes
app.use("/api/comments",commentRouter)
//Like Routes 
app.use("/api/likes",LikeRouter)
///bookmarkRoutes
app.use("/api/book-marks",bookmarkRouter)
//followeRoutes
app.use("/api/follow", followRouter);
//adminRoutes
app.use("/api/admin", adminRouter);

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


