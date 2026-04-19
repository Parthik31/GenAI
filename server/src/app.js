import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";

const app = express();

// Automatically parse the CLIENT_URLS from Render and remove any accidental trailing slashes
const allowedOrigins = (process.env.CLIENT_URLS || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, "")) // Strips ending slash if it exists
    .filter(Boolean);

app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());

// Robust CORS configuration for Netlify/Render communication
app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);
        
        if (allowedOrigins.indexOf(origin) !== -1 || allowedOrigins.includes('*')) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true // Strictly required for Netlify to accept your login cookies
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
