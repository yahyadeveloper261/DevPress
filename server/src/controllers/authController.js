import bcrypt from "bcrypt";
import jwt from 'jsonwebtoken'
import { User } from "../models/User.js";
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const exsitingUser = await User.findOne({ email });
    if (exsitingUser) {
      return res.status(409).json({ message: "Email Already Registered" });
    }
    const hashPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashPassword,
      role: "reader",
    });
    res.status(201).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Register failed",
      error: error.message,
    });
  }
};


export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" })
    }

const token=jwt.sign({userId:user._id,role:user.role},process.env.JWT_TOKEN,{expiresIn:"1m"})

    return res.status(200).json({ message: "Login successfull",token, 
      user: { id: user._id, name: user.name, email: user.email } })
      
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Login failed",
      error: error.message,
    });
  }
};
