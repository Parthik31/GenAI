import { Router } from 'express';
import { 
    registerUserController, 
    loginUserController, 
    logoutUserController, 
    getMeController 
} from "../controllers/auth.controller.js";
import { authUser } from "../middlewares/auth.middleware.js";
import { catchAsync } from "../utils/catchAsync.js"; // Import the wrapper

const authRouter = Router();

// Wrap the controllers
authRouter.post("/register", catchAsync(registerUserController));
authRouter.post("/login", catchAsync(loginUserController));
authRouter.get("/logout", catchAsync(logoutUserController));
authRouter.get("/get-me", authUser, catchAsync(getMeController));

export default authRouter;
