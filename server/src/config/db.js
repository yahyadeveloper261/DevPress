import mongoose from "mongoose";
export const db = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected Successfully");
  } catch (error) {
    console.log(console.error("MongoDB Connection Failed:", error.message));
    process.exit(1);
  }
};
 