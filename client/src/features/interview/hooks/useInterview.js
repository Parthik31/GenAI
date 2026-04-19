import { getAllInterviewReports, generateInterviewReport, getInterviewReportById, generateResumePdf } from "../services/interview.api.js";
import { useCallback, useContext, useEffect } from "react";
import { InterviewContext } from "../interview.context.jsx";
import { useParams } from "react-router";
import toast from "react-hot-toast";

export const useInterview = () => {
    const context = useContext(InterviewContext);
    const { interviewId } = useParams();

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider");
    }

    const {
        loading,
        setLoading,
        isGenerating,
        setIsGenerating,
        report,
        setReport,
        reports,
        setReports
    } = context;

    const generateReport = async ({ jobDescription, selfDescription, resumeFile }) => {
        setIsGenerating(true);
        try {
            const response = await generateInterviewReport({ jobDescription, selfDescription, resumeFile });
            setReport(response.interviewReport);
            return response.interviewReport;
        } catch (error) {
            const message = error?.response?.data?.message || "Failed to generate strategy.";
            toast.error(message);
            throw error;
        } finally {
            setIsGenerating(false);
        }
    };

    const getReportById = useCallback(async (id) => {
        if (!id) return null;

        setLoading(true);
        try {
            const response = await getInterviewReportById(id);
            setReport(response.interviewReport);
            return response.interviewReport;
        } catch (error) {
            const message = error?.response?.data?.message || "Failed to load report.";
            toast.error(message);
            throw error;
        } finally {
            setLoading(false);
        }
    }, [setLoading, setReport]);

    const getReports = useCallback(async () => {
        setLoading(true);
        try {
            const response = await getAllInterviewReports();
            setReports(response.interviewReports);
            return response.interviewReports;
        } catch (error) {
            const message = error?.response?.data?.message || "Failed to load reports.";
            toast.error(message);
            throw error;
        } finally {
            setLoading(false);
        }
    }, [setLoading, setReports]);

    const getResumePdf = async (interviewReportId) => {
        setLoading(true);
        try {
            const blobData = await generateResumePdf({ interviewReportId });
            const url = window.URL.createObjectURL(new Blob([blobData], { type: "application/pdf" }));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", "Tailored_Resume_Strategy.pdf");
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            const message = error?.response?.data?.message || "PDF download failed.";
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (interviewId) {
            getReportById(interviewId);
        } else {
            getReports();
        }
    }, [getReportById, getReports, interviewId]);

    return { loading, isGenerating, report, reports, generateReport, getReportById, getReports, getResumePdf };
};
