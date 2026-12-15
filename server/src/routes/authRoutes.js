import express from 'express'
import { register,login ,logout,refreshAccessToken} from "../controllers/authController.js";
import { validate } from '../middlewares/validate.js';
import { loginSchema, registerSchema } from '../validations/authValidator.js';
export const authRouter=express.Router();
authRouter.post("/register",validate(registerSchema),register);
authRouter.post("/login",validate(loginSchema),login)
authRouter.post("/logout",logout)
authRouter.post("/refresh",refreshAccessToken)