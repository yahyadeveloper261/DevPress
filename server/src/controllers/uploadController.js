
import cloudinary from "../config/cloudinary.js";
import fs from "fs";

// Upload cover image to Cloudinary
export const uploadCoverImage = async (req, res) => {
    try {
        // Check image exists or not
        if (!req.file) {
            return res.status(400).json({
                message: "Please upload an image"
            });
        }

        // Upload image to Cloudinary
        const result = await cloudinary.uploader.upload(req.file.path, {
            folder: "devpress/covers"
        });

        // Delete temporary local image
        fs.unlinkSync(req.file.path);

        // Return image URL
        res.status(200).json({
            message: "Image uploaded successfully",
            coverImage: result.secure_url
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
