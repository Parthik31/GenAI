import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";

const app = express();

const allowedOrigins = (process.env.CLIENT_URLS || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());
app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));

/* Import all routes */
import authRouter from "./routes/auth.routes.js";
import interviewRouter from "./routes/interview.routes.js";

/* Use all routes */
app.use("/api/auth", authRouter);
app.use("/api/interview", interviewRouter);

// Global Error Handling Middleware
app.use((err, req, res, next) => {
    console.error("Backend Error:", err);

    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

    if (err.message === "Only PDF resumes are supported.") {
        return res.status(400).json({ message: err.message });
    }

    if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ message: "Resume file must be under 3MB." });
    }

    res.status(statusCode).json({
        message: err.message || "Internal Server Error",
        stack: process.env.NODE_ENV === "development" ? err.stack : undefined
    });
});

export default app;
