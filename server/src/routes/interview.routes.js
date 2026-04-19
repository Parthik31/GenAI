import express from "express";
import { authUser } from "../middlewares/auth.middleware.js";
import { 
    generateInterViewReportController, 
    getInterviewReportByIdController, 
    getAllInterviewReportsController, 
    generateResumePdfController 
} from "../controllers/interview.controller.js";
import upload from "../middlewares/file.middleware.js";
import { catchAsync } from "../utils/catchAsync.js"; // Import the wrapper

const interviewRouter = express.Router();

// Apply catchAsync to all the controllers to prevent server crashes
interviewRouter.post(
    "/", 
    authUser, 
    upload.single("resume"), 
    catchAsync(generateInterViewReportController)
);

interviewRouter.get(
    "/report/:interviewId", 
    authUser, 
    catchAsync(getInterviewReportByIdController)
);

interviewRouter.get(
    "/", 
    authUser, 
    catchAsync(getAllInterviewReportsController)
);

interviewRouter.get(
    "/resume/pdf/:interviewReportId", 
    authUser, 
    catchAsync(generateResumePdfController)
);

export default interviewRouter;
