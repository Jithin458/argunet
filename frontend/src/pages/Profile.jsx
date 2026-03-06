import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { api } from '../api/axios';
import { Card, CardHeader, CardTitle, CardContent } from '../components/Card';
import { Button } from '../components/Button';
import { User, Mail, MapPin, Calendar, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';

export function Profile() {
    const { activeUser } = useUser();
    const { addToast } = useToast();
    const [userDebates, setUserDebates] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (activeUser) {
            fetchUserDebates();
        }
    }, [activeUser]);

    const fetchUserDebates = async () => {
        try {
            setIsLoading(true);
            const response = await api.get('/debates/?limit=100');

            // Filter debates to only those created by the active user
            const myDebates = response.data.filter(
                (debate) => Number(debate.created_by) === Number(activeUser.user_id)
            );

            // Sort by most recent first
            myDebates.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

            setUserDebates(myDebates);
        } catch (error) {
            console.error('Failed to fetch user debates', error);
            addToast('Failed to load your debates', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    if (!activeUser) {
        return (
            <div className="flex justify-center items-center h-64">
                <p className="text-slate-500">Please log in to view your profile.</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Profile Header Card */}
            <Card className="border-t-4 border-t-primary-500 shadow-md">
                <CardHeader className="bg-slate-50 border-b border-slate-100 p-6">
                    <div className="flex items-center gap-4">
                        <div className="bg-primary-100 p-4 rounded-full text-primary-700">
                            <User className="w-10 h-10" />
                        </div>
                        <div>
                            <CardTitle className="text-2xl font-bold text-slate-800">
                                {activeUser.name}
                            </CardTitle>
                            <p className="text-slate-500 text-sm mt-1 flex items-center gap-2">
                                <Mail className="w-4 h-4" /> {activeUser.email}
                            </p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="flex items-center gap-3 p-4 bg-white rounded-lg border border-slate-200 shadow-sm">
                            <MapPin className="text-slate-400 w-5 h-5" />
                            <div>
                                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Region</p>
                                <p className="font-medium text-slate-800">{activeUser.region}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-4 bg-white rounded-lg border border-slate-200 shadow-sm">
                            <Calendar className="text-slate-400 w-5 h-5" />
                            <div>
                                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Age Group</p>
                                <p className="font-medium text-slate-800">{activeUser.age_group}</p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* User's Debates Section */}
            <div>
                <h2 className="text-xl font-bold text-slate-800 mb-4 border-b pb-2">Debates You Created</h2>

                {isLoading ? (
                    <div className="flex justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                    </div>
                ) : userDebates.length === 0 ? (
                    <Card className="bg-slate-50 border-dashed">
                        <CardContent className="flex flex-col items-center justify-center p-12 text-center">
                            <div className="bg-slate-200 p-3 rounded-full mb-4">
                                <Clock className="w-6 h-6 text-slate-400" />
                            </div>
                            <h3 className="text-lg font-medium text-slate-700 mb-2">No Debates Yet</h3>
                            <p className="text-slate-500 max-w-sm mb-6">
                                You haven't started any debates. When you create one, it will show up here.
                            </p>
                            <Link to="/debates">
                                <Button>Start a Debate</Button>
                            </Link>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-4">
                        {userDebates.map(debate => (
                            <Card key={debate.debate_id} className="hover:border-primary-300 transition-colors shadow-sm">
                                <CardContent className="p-5 flex justify-between items-center">
                                    <div className="flex-1 min-w-0 pr-4">
                                        <div className="flex items-center gap-2 mb-1">
                                            {debate.status === 'OPEN' ? (
                                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase tracking-wider">Open</span>
                                            ) : (
                                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 uppercase tracking-wider">Closed</span>
                                            )}
                                            <span className="text-xs text-slate-400">
                                                {new Date(debate.created_at).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <h3 className="text-lg font-semibold text-slate-800 truncate">
                                            {debate.title}
                                        </h3>
                                    </div>
                                    <div className="flex gap-2">
                                        {debate.status === 'OPEN' && (
                                            <Button
                                                variant="secondary"
                                                size="sm"
                                                className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                                                onClick={async () => {
                                                    try {
                                                        await api.put(`/debates/${debate.debate_id}/close`);
                                                        addToast('Debate closed successfully', 'success');
                                                        fetchUserDebates();
                                                    } catch (error) {
                                                        addToast(error.response?.data?.detail || 'Failed to close debate', 'error');
                                                    }
                                                }}
                                            >
                                                Close Debate
                                            </Button>
                                        )}
                                        <Link to={`/debates/${debate.debate_id}`}>
                                            <Button variant="secondary" size="sm">
                                                View Info
                                            </Button>
                                        </Link>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
