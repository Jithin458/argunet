import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/Card';
import { MessageSquare, LogIn, UserPlus } from 'lucide-react';

export function Login() {
    const navigate = useNavigate();
    const { users, activeUser, selectUser, createUser, loginUser } = useUser();
    const { addToast } = useToast();

    const [mode, setMode] = useState('login'); // 'login' or 'register'
    const [selectedUserId, setSelectedUserId] = useState('');
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');

    const [newName, setNewName] = useState('');
    const [newEmail, setNewEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [newRegion, setNewRegion] = useState('');
    const [newAgeGroup, setNewAgeGroup] = useState('18-25');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (activeUser) {
            navigate('/debates');
        }
    }, [activeUser, navigate]);

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!loginEmail || !loginPassword) {
            addToast('Please enter both email and password', 'warning');
            return;
        }

        const result = await loginUser(loginEmail, loginPassword);
        if (result.success) {
            addToast(`Welcome back, ${result.data.name}!`, 'success');
            navigate('/debates');
        } else {
            addToast(result.error, 'error');
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        if (!newName.trim() || !newEmail.trim() || !newPassword.trim() || !newRegion.trim()) {
            addToast('Name, email, password, and region are required', 'warning');
            return;
        }

        setIsSubmitting(true);
        const result = await createUser(newName, newEmail, newPassword, newRegion, newAgeGroup);
        setIsSubmitting(false);

        if (result.success) {
            addToast('Account created successfully!', 'success');
            navigate('/debates');
        } else {
            addToast(result.error, 'error');
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
                <MessageSquare className="mx-auto h-12 w-12 text-primary-600" />
                <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900 bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-primary-800">
                    ArguNet
                </h2>
                <p className="mt-2 text-center text-sm text-slate-600">
                    Join the conversation on pressing political topics.
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <Card className="shadow-lg border-primary-100">
                    <CardHeader className="bg-white border-b-0 pb-0 pt-6 px-6">
                        <div className="flex rounded-md p-1 bg-slate-100 w-full mb-6">
                            <button
                                className={`flex-1 py-2 text-sm font-medium rounded-sm transition-colors ${mode === 'login' ? 'bg-white shadow-sm text-primary-700' : 'text-slate-500 hover:text-slate-700'}`}
                                onClick={() => setMode('login')}
                            >
                                Existing User
                            </button>
                            <button
                                className={`flex-1 py-2 text-sm font-medium rounded-sm transition-colors ${mode === 'register' ? 'bg-white shadow-sm text-primary-700' : 'text-slate-500 hover:text-slate-700'}`}
                                onClick={() => setMode('register')}
                            >
                                Create Account
                            </button>
                        </div>
                    </CardHeader>
                    <CardContent className="px-6 pb-8 pt-0">
                        {mode === 'login' ? (
                            <form onSubmit={handleLogin} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                                    <input
                                        type="email"
                                        required
                                        className="appearance-none block w-full px-3 py-3 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                                        placeholder="you@example.com"
                                        value={loginEmail}
                                        onChange={(e) => setLoginEmail(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                                    <input
                                        type="password"
                                        required
                                        className="appearance-none block w-full px-3 py-3 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                                        placeholder="••••••••"
                                        value={loginPassword}
                                        onChange={(e) => setLoginPassword(e.target.value)}
                                    />
                                </div>
                                <Button type="submit" className="w-full h-12 text-base font-semibold" disabled={!loginEmail || !loginPassword}>
                                    <LogIn className="w-5 h-5 mr-2" /> Login
                                </Button>
                            </form>
                        ) : (
                            <form onSubmit={handleRegister} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Name *</label>
                                    <input
                                        type="text"
                                        required
                                        className="appearance-none block w-full px-3 py-3 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                                        placeholder="e.g. John Doe"
                                        value={newName}
                                        onChange={(e) => setNewName(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Email *</label>
                                    <input
                                        type="email"
                                        required
                                        className="appearance-none block w-full px-3 py-3 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                                        placeholder="you@example.com"
                                        value={newEmail}
                                        onChange={(e) => setNewEmail(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Password *</label>
                                    <input
                                        type="password"
                                        required
                                        className="appearance-none block w-full px-3 py-3 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                                        placeholder="••••••••"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Region *</label>
                                        <select
                                            className="block w-full px-3 py-3 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm bg-white"
                                            value={newRegion}
                                            onChange={(e) => setNewRegion(e.target.value)}
                                            required
                                        >
                                            <option value="">-- Select Region --</option>
                                            <option value="North America">North America</option>
                                            <option value="Europe">Europe</option>
                                            <option value="Asia">Asia</option>
                                            <option value="South America">South America</option>
                                            <option value="Africa">Africa</option>
                                            <option value="Oceania">Oceania</option>
                                            <option value="Middle East">Middle East</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Age Group *</label>
                                        <select
                                            className="block w-full px-3 py-3 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm bg-white"
                                            value={newAgeGroup}
                                            onChange={(e) => setNewAgeGroup(e.target.value)}
                                        >
                                            <option value="18-25">18-25</option>
                                            <option value="26-35">26-35</option>
                                            <option value="36-50">36-50</option>
                                            <option value="50+">50+</option>
                                        </select>
                                    </div>
                                </div>
                                <Button type="submit" className="w-full h-12 text-base font-semibold mt-4" isLoading={isSubmitting}>
                                    <UserPlus className="w-5 h-5 mr-2" /> Create Account
                                </Button>
                            </form>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
