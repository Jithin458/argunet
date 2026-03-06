import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { useUser } from '../context/UserContext';
import { AlertCircle } from 'lucide-react';

export function AppLayout() {
    const { activeUser, isLoading } = useUser();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    if (!activeUser) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="min-h-screen flex flex-col pt-16 -mt-16">
            <Navbar />

            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                <div className="animate-in fade-in duration-500">
                    <Outlet />
                </div>
            </main>

            <footer className="bg-white border-t border-slate-200 py-6 mt-auto">
                <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
                    ArguNet &copy; {new Date().getFullYear()}
                </div>
            </footer>
        </div>
    );
}
