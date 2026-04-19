import React, { useMemo, useRef, useState } from "react";
import { useInterview } from "../hooks/useInterview.js";
import { useNavigate } from "react-router";
import { Briefcase, User, UploadCloud, ChevronRight, ChevronLeft, X, Sparkles, Clock3, CircleUserRound, LogOut, ChevronDown } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../auth/hooks/useAuth.js";

const MAX_FILE_SIZE = 3 * 1024 * 1024;

const Home = () => {
    const { isGenerating, generateReport, reports, loading } = useInterview();
    const { user, handleLogout } = useAuth();
    const [step, setStep] = useState(1);
    const [jobDescription, setJobDescription] = useState("");
    const [selfDescription, setSelfDescription] = useState("");
    const [resumeFileName, setResumeFileName] = useState("");
    const [profileOpen, setProfileOpen] = useState(false);
    const resumeInputRef = useRef();
    const navigate = useNavigate();

    const canProceedStep1 = jobDescription.trim().length > 50;
    const canGenerate = Boolean(resumeFileName || selfDescription.trim().length > 60) && !isGenerating;

    const reportCountLabel = useMemo(() => {
        if (!reports.length) return "No reports yet";
        return `${reports.length} saved ${reports.length === 1 ? "report" : "reports"}`;
    }, [reports.length]);

    const clearFile = (e) => {
        if (e) e.preventDefault();
        setResumeFileName("");
        if (resumeInputRef.current) resumeInputRef.current.value = "";
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.type !== "application/pdf") {
            toast.error("Only PDF resumes are supported.");
            clearFile(e);
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            toast.error("File is too large. Please upload a resume under 3MB.");
            clearFile(e);
            return;
        }

        setResumeFileName(file.name);
    };

    const handleGenerateReport = async () => {
        const resumeFile = resumeInputRef.current?.files[0];
        if (!jobDescription.trim() || (!resumeFile && !selfDescription.trim())) return;

        const data = await generateReport({ jobDescription, selfDescription, resumeFile });
        if (data?._id) navigate(`/interview/${data._id}`);
    };

    const onLogout = async () => {
        await handleLogout();
        navigate("/login");
    };

    if (isGenerating) {
        return (
            <main className="flex min-h-screen flex-col items-center justify-center bg-slate-950">
                <div className="h-14 w-14 animate-spin rounded-full border-4 border-indigo-300/30 border-t-sky-300" />
                <p className="mt-4 text-sm text-slate-300">Generating your interview strategy...</p>
            </main>
        );
    }

    return (
        <div className="relative min-h-screen overflow-hidden bg-slate-950 px-4 py-8 md:px-8 md:py-10">
            <div className="pointer-events-none absolute -top-20 left-0 h-80 w-80 rounded-full bg-indigo-500/12 blur-3xl" />
            <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-sky-500/12 blur-3xl" />

            <div className="absolute right-4 top-4 z-30 md:right-8 md:top-6">
                <div className="relative">
                    <button
                        onClick={() => setProfileOpen((prev) => !prev)}
                        className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-slate-900/80 px-3 py-2 text-sm text-slate-200 backdrop-blur-xl hover:bg-white/10"
                    >
                        <CircleUserRound className="h-4 w-4 text-sky-200" />
                        <span className="max-w-24 truncate">{user?.username || "Profile"}</span>
                        <ChevronDown className={`h-4 w-4 transition ${profileOpen ? "rotate-180" : ""}`} />
                    </button>

                    {profileOpen && (
                        <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-white/15 bg-slate-900/95 p-4 shadow-xl backdrop-blur-xl">
                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Account</p>
                            <p className="mt-2 text-sm font-semibold text-white">{user?.username || "User"}</p>
                            <p className="mt-1 truncate text-xs text-slate-300">{user?.email || "No email"}</p>

                            <button
                                onClick={onLogout}
                                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-300/30 bg-rose-500/10 px-3 py-2 text-sm font-semibold text-rose-200 hover:bg-rose-500/20"
                            >
                                <LogOut className="h-4 w-4" /> Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div className="relative mx-auto flex w-full max-w-5xl flex-col gap-6 pt-10">
                <header className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 backdrop-blur-xl md:p-6">
                    <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/35 bg-indigo-400/12 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-indigo-200">
                        <Sparkles className="h-3.5 w-3.5" /> intervue.ai
                    </div>

                    <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white md:text-3xl">Interview Prep That Feels Like Live Coaching</h1>
                    <p className="mt-2 max-w-3xl text-sm text-slate-300 md:text-base">
                        Generate a role-specific strategy with <strong>10 technical + 10 behavioral</strong> questions, strong model answers, preparation roadmap, and focused tips.
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                            <Clock3 className="h-3.5 w-3.5 text-sky-200" /> Typical generation: 8-20s
                        </span>
                        <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">{reportCountLabel}</span>
                    </div>
                </header>

                <div className="rounded-2xl border border-white/10 bg-slate-900/65 p-4 backdrop-blur-xl md:p-6">
                    <div className="mb-5 flex items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                        <span>Step {step} of 2</span>
                        <span>{step === 1 ? "Job Target" : "Candidate Profile"}</span>
                    </div>
                    <div className="mb-6 h-2 w-full overflow-hidden rounded-full bg-white/5">
                        <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-sky-500 transition-all duration-400" style={{ width: step === 1 ? "50%" : "100%" }} />
                    </div>

                    {step === 1 ? (
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 text-white">
                                <div className="rounded-xl border border-indigo-400/35 bg-indigo-500/12 p-2.5 text-indigo-200"><Briefcase className="h-5 w-5" /></div>
                                <div>
                                    <h2 className="text-lg font-bold">Target Job Description</h2>
                                    <p className="text-sm text-slate-400">Paste the role details and key requirements.</p>
                                </div>
                            </div>
                            <textarea
                                value={jobDescription}
                                onChange={(e) => setJobDescription(e.target.value)}
                                className="h-56 w-full rounded-2xl border border-white/10 bg-slate-950/70 p-4 text-sm leading-relaxed text-slate-100 outline-none transition focus:border-indigo-400/60"
                                placeholder="Paste full job description here..."
                            />
                            <div className="flex justify-end">
                                <button
                                    onClick={() => setStep(2)}
                                    disabled={!canProceedStep1}
                                    className="inline-flex items-center gap-2 rounded-xl border border-indigo-300/40 bg-indigo-500/20 px-5 py-2.5 text-sm font-semibold text-indigo-100 transition hover:bg-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Continue <ChevronRight className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-5">
                            <div className="flex items-center gap-3 text-white">
                                <div className="rounded-xl border border-sky-300/35 bg-sky-500/15 p-2.5 text-sky-200"><User className="h-5 w-5" /></div>
                                <div>
                                    <h2 className="text-lg font-bold">Your Background</h2>
                                    <p className="text-sm text-slate-400">Upload your PDF resume or add a strong summary.</p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Resume (PDF, max 3MB)</label>
                                    {resumeFileName && (
                                        <button onClick={clearFile} className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-slate-300 hover:text-rose-300">
                                            <X className="h-3.5 w-3.5" /> Remove
                                        </button>
                                    )}
                                </div>
                                <label className={`flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed p-6 text-center transition ${resumeFileName ? "border-sky-300/45 bg-sky-500/12" : "border-white/15 bg-slate-950/60 hover:border-sky-300/40"}`}>
                                    <UploadCloud className="h-8 w-8 text-sky-200" />
                                    <span className="text-sm font-medium text-slate-200">{resumeFileName || "Click to upload your resume"}</span>
                                    <input ref={resumeInputRef} onChange={handleFileChange} hidden type="file" accept=".pdf,application/pdf" />
                                </label>
                            </div>

                            <div className="text-center text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">or</div>

                            <div className="space-y-3">
                                <label className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Self Summary</label>
                                <textarea
                                    value={selfDescription}
                                    onChange={(e) => setSelfDescription(e.target.value)}
                                    className="h-32 w-full rounded-2xl border border-white/10 bg-slate-950/70 p-4 text-sm leading-relaxed text-slate-100 outline-none transition focus:border-sky-400/60"
                                    placeholder="Summarize your experience, projects, stack, and strengths."
                                />
                            </div>

                            <div className="flex items-center justify-between">
                                <button onClick={() => setStep(1)} className="inline-flex items-center gap-2 px-2 py-2 text-sm font-semibold text-slate-300 hover:text-white">
                                    <ChevronLeft className="h-4 w-4" /> Back
                                </button>
                                <button
                                    onClick={handleGenerateReport}
                                    disabled={!canGenerate}
                                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-indigo-500/25 transition hover:from-indigo-400 hover:to-sky-400 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Generate Strategy
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                <section className="rounded-2xl border border-white/10 bg-slate-900/65 p-4 backdrop-blur-xl md:p-6">
                    <div className="mb-4 flex items-center justify-between">
                        <h3 className="text-lg font-bold text-white">Recent Reports</h3>
                        {loading && <span className="text-xs text-slate-400">Refreshing...</span>}
                    </div>

                    {reports.length === 0 ? (
                        <p className="text-sm text-slate-400">Your generated strategies will appear here.</p>
                    ) : (
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                            {reports.map((report) => (
                                <button
                                    key={report._id}
                                    onClick={() => navigate(`/interview/${report._id}`)}
                                    className="rounded-2xl border border-white/10 bg-slate-950/55 p-4 text-left transition hover:border-indigo-300/45"
                                >
                                    <h4 className="truncate text-sm font-semibold text-slate-100">{report.title || "Untitled Role"}</h4>
                                    <p className="mt-2 text-xs text-slate-400">{new Date(report.createdAt).toLocaleDateString()}</p>
                                    <p className="mt-3 inline-flex rounded-lg bg-white/5 px-2 py-1 text-xs text-sky-200">Match Score: {report.matchScore}%</p>
                                </button>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
};

export default Home;
