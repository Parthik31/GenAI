import React, { useMemo, useState } from "react";
import { useInterview } from "../hooks/useInterview";
import { useNavigate, useParams } from "react-router";
import {
    ArrowLeft,
    BookOpen,
    Brain,
    CheckCircle2,
    ChevronDown,
    Download,
    Lightbulb,
    Loader2,
    Map,
    Target,
    Users
} from "lucide-react";

const FormattedContent = ({ content }) => {
    if (!content) return null;

    return (
        <div className="space-y-2">
            {content
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean)
                .map((line, idx) => {
                    const isBullet = line.startsWith("-") || line.startsWith("*");
                    const cleanLine = line.replace(/^[-*]\s*/, "");
                    const parts = cleanLine.split(/(\*\*.*?\*\*)/g);

                    return (
                        <div key={idx} className="flex items-start gap-2 text-sm leading-relaxed text-slate-200">
                            {isBullet && <span className="mt-[7px] h-1.5 w-1.5 rounded-full bg-sky-300" />}
                            <div>
                                {parts.map((part, i) => (
                                    part.startsWith("**") && part.endsWith("**")
                                        ? <strong key={i} className="font-semibold text-white">{part.slice(2, -2)}</strong>
                                        : <span key={i}>{part}</span>
                                ))}
                            </div>
                        </div>
                    );
                })}
        </div>
    );
};

const NAV_ITEMS = [
    { id: "technical", label: "Technical Q&A", icon: <Brain className="h-4 w-4" /> },
    { id: "behavioral", label: "Behavioral Q&A", icon: <Users className="h-4 w-4" /> },
    { id: "roadmap", label: "Prep Roadmap", icon: <Map className="h-4 w-4" /> },
    { id: "tips", label: "Strategy Tips", icon: <Lightbulb className="h-4 w-4" /> }
];

const QuestionCard = ({ item, index, showMeta = false }) => {
    const [open, setOpen] = useState(index < 2);

    return (
        <article className="rounded-2xl border border-white/10 bg-slate-900/75 p-4 transition hover:border-indigo-300/45 md:p-5">
            <button className="flex w-full items-start justify-between gap-3 text-left" onClick={() => setOpen((prev) => !prev)}>
                <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-sky-300">Question {index + 1}</p>
                    <h3 className="text-base font-semibold text-white">{item.question}</h3>
                    {showMeta && (
                        <p className="mt-2 text-xs text-slate-400">
                            {item.category || "Core Engineering"} | {item.difficulty || "Medium"}
                        </p>
                    )}
                </div>
                <ChevronDown className={`h-5 w-5 shrink-0 text-slate-400 transition ${open ? "rotate-180" : ""}`} />
            </button>

            {open && (
                <div className="mt-4 space-y-4 border-t border-white/10 pt-4">
                    <section>
                        <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-violet-300">
                            <Target className="h-3.5 w-3.5" /> Interviewer Intention
                        </p>
                        <FormattedContent content={item.intention} />
                    </section>
                    <section>
                        <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-sky-300">
                            <BookOpen className="h-3.5 w-3.5" /> Answer
                        </p>
                        <FormattedContent content={item.answer} />
                    </section>
                </div>
            )}
        </article>
    );
};

const Interview = () => {
    const [activeNav, setActiveNav] = useState("technical");
    const { report, loading, getResumePdf } = useInterview();
    const { interviewId } = useParams();
    const navigate = useNavigate();

    const scoreClass = useMemo(() => {
        if (!report) return "text-slate-100 border-white/20";
        if (report.matchScore >= 80) return "text-emerald-300 border-emerald-300/60";
        if (report.matchScore >= 60) return "text-amber-300 border-amber-300/60";
        return "text-rose-300 border-rose-300/60";
    }, [report]);

    if (loading || !report) {
        return (
            <main className="flex min-h-screen flex-col items-center justify-center bg-slate-950">
                <Loader2 className="mb-4 h-12 w-12 animate-spin text-sky-300" />
                <p className="text-sm text-slate-300">Loading your interview strategy...</p>
            </main>
        );
    }

    return (
        <div className="relative min-h-screen overflow-hidden bg-slate-950 px-4 py-6 md:px-8 md:py-8">
            <div className="pointer-events-none absolute -top-20 left-0 h-80 w-80 rounded-full bg-indigo-500/12 blur-3xl" />
            <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-sky-500/12 blur-3xl" />

            <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 gap-6 lg:grid-cols-[260px_1fr_280px]">
                <aside className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 backdrop-blur-xl">
                    <button onClick={() => navigate("/home")} className="mb-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-300 hover:text-white">
                        <ArrowLeft className="h-4 w-4" /> Back
                    </button>

                    <h1 className="text-lg font-bold text-white">{report.title}</h1>
                    <p className="mt-1 text-xs text-slate-400">Study and Learn Mode</p>

                    <div className="mt-6 space-y-2">
                        {NAV_ITEMS.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => setActiveNav(item.id)}
                                className={`flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm transition ${activeNav === item.id ? "border border-indigo-300/40 bg-indigo-500/20 text-indigo-100" : "border border-transparent text-slate-300 hover:bg-white/5"}`}
                            >
                                {item.icon}
                                {item.label}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={() => getResumePdf(interviewId)}
                        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10"
                    >
                        <Download className="h-4 w-4" /> Export PDF
                    </button>
                </aside>

                <main className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 backdrop-blur-xl md:p-6">
                    <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
                        <h2 className="text-2xl font-bold text-white">{NAV_ITEMS.find((item) => item.id === activeNav)?.label}</h2>
                        <p className="text-xs text-slate-400">
                            {activeNav === "technical" && `${report.technicalQuestions?.length || 0} questions`}
                            {activeNav === "behavioral" && `${report.behavioralQuestions?.length || 0} questions`}
                            {activeNav === "roadmap" && `${report.preparationPlan?.length || 0} days`}
                            {activeNav === "tips" && `${report.interviewTips?.length || 0} tips`}
                        </p>
                    </div>

                    {activeNav === "technical" && (
                        <div className="space-y-4">
                            {report.technicalQuestions?.map((item, idx) => (
                                <QuestionCard key={idx} item={item} index={idx} showMeta />
                            ))}
                        </div>
                    )}

                    {activeNav === "behavioral" && (
                        <div className="space-y-4">
                            {report.behavioralQuestions?.map((item, idx) => (
                                <QuestionCard key={idx} item={item} index={idx} />
                            ))}
                        </div>
                    )}

                    {activeNav === "tips" && (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {report.interviewTips?.map((tip, idx) => (
                                <article key={idx} className="rounded-2xl border border-white/10 bg-slate-950/65 p-4">
                                    <p className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-sky-300">
                                        <Lightbulb className="h-3.5 w-3.5" /> Tip {idx + 1}
                                    </p>
                                    <FormattedContent content={tip} />
                                </article>
                            ))}
                        </div>
                    )}

                    {activeNav === "roadmap" && (
                        <div className="space-y-4">
                            {report.preparationPlan?.map((day, idx) => (
                                <article key={idx} className="rounded-2xl border border-white/10 bg-slate-950/65 p-4">
                                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-violet-300">Day {day.day}</p>
                                    <h3 className="mt-1 text-base font-semibold text-white">{day.focus}</h3>
                                    <ul className="mt-3 space-y-2">
                                        {day.tasks.map((task, taskIdx) => (
                                            <li key={taskIdx} className="flex items-start gap-2 text-sm text-slate-200">
                                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
                                                <FormattedContent content={task} />
                                            </li>
                                        ))}
                                    </ul>
                                </article>
                            ))}
                        </div>
                    )}
                </main>

                <aside className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 backdrop-blur-xl">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Role Fit Score</p>
                    <div className={`mt-3 inline-flex h-28 w-28 items-center justify-center rounded-full border-4 text-4xl font-bold ${scoreClass}`}>
                        {report.matchScore}
                    </div>

                    <div className="mt-6">
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Skill Gaps</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                            {report.skillGaps?.length ? report.skillGaps.map((gap, idx) => (
                                <span key={idx} className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-slate-200">
                                    {gap.skill} ({gap.severity})
                                </span>
                            )) : <p className="text-sm text-slate-400">No major gaps detected.</p>}
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default Interview;

