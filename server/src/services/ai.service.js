import { GoogleGenAI } from "@google/genai";
import puppeteer from "puppeteer";
import crypto from "crypto";

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY
});

const REPORT_CACHE_TTL_MS = 1000 * 60 * 20;
const reportCache = new Map();

function normalizeInput(text = "", maxLen = 6000) {
    return text.replace(/\s+/g, " ").trim().slice(0, maxLen);
}

function cacheKeyFromPayload(payload) {
    const hash = crypto.createHash("sha256");
    hash.update(JSON.stringify(payload));
    return hash.digest("hex");
}

function sanitizeText(text = "") {
    return String(text)
        .replace(/`+/g, "")
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u201C\u201D]/g, '"')
        .trim();
}

function buildLearningBlocks(prefix, count, source = []) {
    const safeSource = Array.isArray(source) ? source : [];
    const fallback = [];

    for (let i = 0; i < count; i += 1) {
        const item = safeSource[i];
        if (item?.question && item?.answer && item?.intention) {
            fallback.push(item);
            continue;
        }

        fallback.push({
            question: `${prefix} practice question ${i + 1}`,
            intention: "**Why this matters:** The interviewer is checking practical clarity, structured thinking, and ownership.",
            answer: [
                "- **Core idea:** Explain the concept in plain language.",
                "- **How it works:** Walk through architecture or execution flow.",
                "- **Real example:** Share a production scenario with tradeoffs.",
                "- **Risk + improvement:** Mention one pitfall and one improvement path."
            ].join("\n")
        });
    }

    return fallback;
}

function normalizeReportShape(raw = {}) {
    const technicalQuestions = buildLearningBlocks("Technical", 10, raw.technicalQuestions).map((item, idx) => ({
        question: sanitizeText(item.question),
        intention: sanitizeText(item.intention),
        answer: sanitizeText(item.answer),
        category: sanitizeText(item.category || "Core Engineering"),
        difficulty: ["Easy", "Medium", "Hard"].includes(item.difficulty) ? item.difficulty : idx < 3 ? "Easy" : idx < 7 ? "Medium" : "Hard"
    }));

    const behavioralQuestions = buildLearningBlocks("Behavioral", 10, raw.behavioralQuestions).map((item) => ({
        question: sanitizeText(item.question),
        intention: sanitizeText(item.intention),
        answer: sanitizeText(item.answer)
    }));

    const skillGaps = (Array.isArray(raw.skillGaps) ? raw.skillGaps : [])
        .filter((gap) => gap?.skill)
        .slice(0, 8)
        .map((gap) => ({
            skill: sanitizeText(gap.skill),
            severity: ["low", "medium", "high"].includes(gap.severity) ? gap.severity : "medium"
        }));

    const preparationPlan = (Array.isArray(raw.preparationPlan) ? raw.preparationPlan : [])
        .slice(0, 5)
        .map((day, idx) => ({
            day: Number(day?.day) || idx + 1,
            focus: sanitizeText(day?.focus || `Day ${idx + 1} focus`),
            tasks: (Array.isArray(day?.tasks) ? day.tasks : [])
                .filter(Boolean)
                .map((task) => sanitizeText(task))
                .slice(0, 5)
        }))
        .filter((day) => day.tasks.length > 0);

    return {
        title: sanitizeText(raw.title || "Interview Preparation Strategy"),
        matchScore: Math.max(0, Math.min(100, Number(raw.matchScore) || 65)),
        technicalQuestions,
        behavioralQuestions,
        skillGaps,
        preparationPlan,
        interviewTips: (Array.isArray(raw.interviewTips) ? raw.interviewTips : []).map((tip) => sanitizeText(tip)).slice(0, 8)
    };
}

export async function generateInterviewReport({ resume, selfDescription, jobDescription }) {
    const safeResume = normalizeInput(resume, 8000);
    const safeSelfDescription = normalizeInput(selfDescription, 2500);
    const safeJobDescription = normalizeInput(jobDescription, 4500);

    const payload = {
        resume: safeResume,
        selfDescription: safeSelfDescription,
        jobDescription: safeJobDescription
    };

    const key = cacheKeyFromPayload(payload);
    const cached = reportCache.get(key);
    if (cached && Date.now() - cached.createdAt < REPORT_CACHE_TTL_MS) {
        return cached.value;
    }

    const prompt = `You are an elite interview mentor in Study & Learn mode.
Return JSON only.

Context:
- Candidate Resume: ${safeResume || "Not provided"}
- Candidate Self-Description: ${safeSelfDescription || "Not provided"}
- Target Job Description: ${safeJobDescription}

Requirements:
1. Extract probable role title and provide matchScore (0-100).
2. Generate exactly 10 technical and exactly 10 behavioral questions.
3. Each technical answer must be point-wise (not paragraph) and include bullet lines with bold subheadings:
   - **Fundamental Concept:**
   - **Under the Hood:**
   - **Real-World Application:**
   - **Common Pitfalls:**
4. Each behavioral answer must be point-wise (not paragraph) and include bullet lines with bold subheadings:
   - **Psychological Intent:**
   - **Ideal Framework (STAR):**
   - **Winning Edge:**
5. Create a practical preparationPlan (3-5 days) with concrete tasks.
6. Provide interviewTips with tactical and specific guidance.
7. Use concise bullets with "-" where useful and avoid fluff.
8. Never use backticks in question, intention, answer, or tips text. Use normal quotes " " or ' ' and bold important words only.`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            temperature: 0.45,
            topP: 0.9,
            thinkingConfig: {
                thinkingBudget: 0
            },
            responseMimeType: "application/json",
            responseSchema: {
                type: "OBJECT",
                properties: {
                    title: { type: "STRING" },
                    matchScore: { type: "INTEGER" },
                    technicalQuestions: {
                        type: "ARRAY",
                        minItems: 10,
                        maxItems: 10,
                        items: {
                            type: "OBJECT",
                            properties: {
                                question: { type: "STRING" },
                                intention: { type: "STRING" },
                                answer: { type: "STRING" },
                                category: { type: "STRING" },
                                difficulty: { type: "STRING", description: "Easy, Medium, or Hard" }
                            },
                            required: ["question", "intention", "answer", "category", "difficulty"]
                        }
                    },
                    behavioralQuestions: {
                        type: "ARRAY",
                        minItems: 10,
                        maxItems: 10,
                        items: {
                            type: "OBJECT",
                            properties: {
                                question: { type: "STRING" },
                                intention: { type: "STRING" },
                                answer: { type: "STRING" }
                            },
                            required: ["question", "intention", "answer"]
                        }
                    },
                    skillGaps: {
                        type: "ARRAY",
                        items: {
                            type: "OBJECT",
                            properties: {
                                skill: { type: "STRING" },
                                severity: { type: "STRING", description: "low, medium, or high" }
                            },
                            required: ["skill", "severity"]
                        }
                    },
                    preparationPlan: {
                        type: "ARRAY",
                        items: {
                            type: "OBJECT",
                            properties: {
                                day: { type: "INTEGER" },
                                focus: { type: "STRING" },
                                tasks: { type: "ARRAY", items: { type: "STRING" } }
                            },
                            required: ["day", "focus", "tasks"]
                        }
                    },
                    interviewTips: {
                        type: "ARRAY",
                        items: { type: "STRING" }
                    }
                },
                required: ["title", "matchScore", "technicalQuestions", "behavioralQuestions", "skillGaps", "preparationPlan", "interviewTips"]
            }
        }
    });

    let cleanText = response.text.trim();
    if (cleanText.startsWith("```json")) {
        cleanText = cleanText.replace(/^```json\n?/, "").replace(/\n?```$/, "");
    } else if (cleanText.startsWith("```")) {
        cleanText = cleanText.replace(/^```\n?/, "").replace(/\n?```$/, "");
    }

    try {
        const normalizedReport = normalizeReportShape(JSON.parse(cleanText));
        reportCache.set(key, {
            createdAt: Date.now(),
            value: normalizedReport
        });
        return normalizedReport;
    } catch (error) {
        console.error("----- FATAL JSON PARSE ERROR -----");
        console.error("Raw AI Output:", cleanText);
        console.error("----------------------------------");
        throw new Error("The AI generated improperly formatted data. Please try again.");
    }
}

async function generatePdfFromHtml(htmlContent) {
    const browser = await puppeteer.launch({
        headless: true,
        args: [
            "--no-sandbox",
            "--disable-setuid-sandbox",
            "--disable-dev-shm-usage",
            "--disable-gpu"
        ]
    });

    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: "networkidle2" });

    const pdfBuffer = await page.pdf({
        format: "A4",
        margin: { top: "20mm", bottom: "20mm", left: "15mm", right: "15mm" }
    });

    await browser.close();
    return pdfBuffer;
}

export async function generateResumePdf({ resume, selfDescription, jobDescription }) {
    const prompt = `Act as an expert resume writer. Generate a professional, modern HTML resume.

    Resume Info: ${resume || ""}
    Self Description: ${selfDescription || ""}
    Job Description: ${jobDescription}

    Instructions: Output ONLY raw, clean HTML code starting with <!DOCTYPE html>. Do NOT wrap it in markdown, do NOT use backticks, and do NOT output JSON. Just the raw HTML document. Incorporate inline CSS for styling.`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt
    });

    let htmlContent = response.text.trim();
    if (htmlContent.startsWith("```html")) {
        htmlContent = htmlContent.replace(/^```html\n/, "").replace(/\n```$/, "");
    } else if (htmlContent.startsWith("```")) {
        htmlContent = htmlContent.replace(/^```\n/, "").replace(/\n```$/, "");
    }

    return await generatePdfFromHtml(htmlContent);
}

