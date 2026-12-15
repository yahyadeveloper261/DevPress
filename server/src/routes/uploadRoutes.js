
import express from "express";
import { upload } from "../middlewares/uploadMiddleware.js";
import { uploadCoverImage } from "../controllers/uploadController.js";

 export const uploadRouter = express.Router();

uploadRouter.post(
    "/cover-image",
    upload.single("coverImage"),
    uploadCoverImage
);


