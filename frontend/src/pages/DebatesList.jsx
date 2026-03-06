import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/axios';
import { Button } from '../components/Button';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../components/Card';
import { useUser } from '../context/UserContext';
import { useToast } from '../context/ToastContext';
import { MessageCircle, Plus, CheckCircle2, AlertCircle, Trophy, Award } from 'lucide-react';

export function DebatesList() {
    const [debates, setDebates] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [newDescription, setNewDescription] = useState('');

    const { activeUser } = useUser();
    const { addToast } = useToast();

    useEffect(() => {
        fetchDebates();
    }, []);

    const fetchDebates = async () => {
        try {
            setIsLoading(true);
            const [debatesRes, analyticsRes] = await Promise.all([
                api.get('/debates/?limit=100'),
                api.get('/analytics/debate-results').catch(() => ({ data: [] }))
            ]);

            const rawDebates = debatesRes.data;
            const analyticsData = analyticsRes.data;

            const mergedDebates = rawDebates.map(debate => {
                const results = analyticsData.find(a => Number(a.debate_id) === Number(debate.debate_id));
                return {
                    ...debate,
                    total_for: results ? results.total_for : 0,
                    total_against: results ? results.total_against : 0
                };
            });

            mergedDebates.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

            setDebates(mergedDebates);
        } catch (err) {
            addToast('Failed to load debates.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateDebate = async (e) => {
        e.preventDefault();
        if (!newTitle.trim()) {
            addToast('Debate title is required.', 'warning');
            return;
        }
        if (!activeUser) {
            addToast('Please login to create a debate', 'warning');
            return;
        }
        try {
            setIsCreating(true);
            const res = await api.post('/debates/', {
                title: newTitle,
                description: newDescription,
                created_by: activeUser.user_id,
                start_time: new Date().toISOString(),
                end_time: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
            });
            setDebates([res.data, ...debates]);
            setNewTitle('');
            setNewDescription('');
            addToast('Debate created successfully', 'success');

            // Close form or scroll
        } catch (err) {
            addToast(err.response?.data?.detail || 'Failed to create debate', 'error');
        } finally {
            setIsCreating(false);
        }
    };

    return (
        <div className="space-y-8">
            {/* Header and Create Form */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Active Debates</h1>
                    <p className="text-slate-500 mt-1">Join the conversation on pressing political topics.</p>
                </div>
            </div>

            <div className="flex flex-col gap-8">
                {/* Main Grid */}
                <div className="space-y-6">
                    <Card className="bg-white border-primary-100 shadow-md">
                        <CardHeader className="bg-primary-50">
                            <CardTitle className="flex items-center text-primary-900">
                                <Plus className="w-5 h-5 mr-2" /> Start a New Debate
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleCreateDebate} className="space-y-4 pt-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Title *</label>
                                    <input
                                        type="text"
                                        autoFocus
                                        className="w-full rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm border p-2.5 outline-none"
                                        placeholder="e.g., Should healthcare be universal?"
                                        value={newTitle}
                                        onChange={(e) => setNewTitle(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                                    <textarea
                                        className="w-full rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm border p-2.5 outline-none"
                                        rows="2"
                                        placeholder="Provide some context..."
                                        value={newDescription}
                                        onChange={(e) => setNewDescription(e.target.value)}
                                    />
                                </div>
                                <div className="flex justify-end">
                                    <Button type="submit" isLoading={isCreating}>Create Debate</Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                        {isLoading ? (
                            <div className="col-span-full py-12 flex justify-center">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                            </div>
                        ) : debates.length === 0 ? (
                            <div className="col-span-full py-12 text-center text-slate-500 bg-white rounded-xl border border-slate-200 border-dashed">
                                <MessageCircle className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                                <h3 className="text-lg font-medium text-slate-900">No debates found</h3>
                                <p>Be the first to start a discussion!</p>
                            </div>
                        ) : (
                            debates.map((debate) => (
                                <Card key={debate.debate_id} className="flex flex-col hover:shadow-lg transition-shadow duration-200">
                                    <CardHeader>
                                        <div className="flex justify-between items-start gap-2">
                                            <Link to={`/debates/${debate.debate_id}`} className="hover:text-primary-600 transition-colors">
                                                <CardTitle className="line-clamp-2 leading-tight" title={debate.title}>
                                                    {debate.title}
                                                </CardTitle>
                                            </Link>
                                            {debate.status === "OPEN" ? (
                                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 flex-shrink-0">
                                                    OPEN
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 flex-shrink-0">
                                                    CLOSED
                                                </span>
                                            )}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="flex-1">
                                        <p className="text-slate-600 text-sm line-clamp-3 mb-4">
                                            {debate.description || 'No description provided.'}
                                        </p>
                                        <div className="flex justify-between text-sm text-slate-500 font-medium">
                                            <div className="flex items-center gap-1.5 text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
                                                <CheckCircle2 className="w-4 h-4" /> {debate.total_for || 0}
                                            </div>
                                            <div className="flex items-center gap-1.5 text-red-600 bg-red-50 px-2 py-1 rounded">
                                                <AlertCircle className="w-4 h-4" /> {debate.total_against || 0}
                                            </div>
                                        </div>
                                    </CardContent>
                                    <CardFooter className="justify-between">
                                        <span className="text-xs text-slate-500">
                                            {new Date(debate.created_at).toLocaleDateString()}
                                        </span>
                                        <Link to={`/debates/${debate.debate_id}`}>
                                            <Button variant="secondary" size="sm">View Details</Button>
                                        </Link>
                                    </CardFooter>
                                </Card>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
