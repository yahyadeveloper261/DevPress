import express from 'express'
import { register,login } from "../controllers/authController.js";
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validate.js';
import { loginSchema, registerSchema } from '../validations/authValidator.js';
export const authRouter=express.Router();
authRouter.post("/register",validate(registerSchema),register);
authRouter.post("/login",validate(loginSchema),login)