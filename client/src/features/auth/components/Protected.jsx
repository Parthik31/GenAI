import { useAuth } from "../hooks/useAuth";
import { Navigate } from "react-router";
import { Loader2 } from "lucide-react";
import React from 'react';

const Protected = ({ children }) => {
    const { loading, user } = useAuth();

    if (loading) {
        return (
            <main className="min-h-screen flex items-center justify-center bg-slate-950">
                <Loader2 className="w-10 h-10 animate-spin text-rose-500" />
            </main>
        );
    }

    if (!user) {
        return <Navigate to={'/login'} />;
    }
    
    return children;
};

export default Protected;
