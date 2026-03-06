import React, { useState, useEffect } from 'react';
import { api } from '../api/axios';
import { Card, CardHeader, CardTitle, CardContent } from '../components/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Trophy, TrendingUp, Users, Map, Award } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useUser } from '../context/UserContext';

const COLORS = ['#10b981', '#ef4444', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899'];

export function AnalyticsDashboard() {
    const [debateResults, setDebateResults] = useState([]);
    const [regionalBreakdown, setRegionalBreakdown] = useState([]);
    const [topArguments, setTopArguments] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const { addToast } = useToast();
    const { activeUser } = useUser();

    useEffect(() => {
        fetchAnalytics();
    }, [activeUser]);

    const fetchAnalytics = async () => {
        try {
            setIsLoading(true);

            let resultsPromise = api.get('/analytics/debate-results').catch(() => ({ data: [] }));
            let regionalPromise = api.get('/analytics/regional-debate-breakdown').catch(() => ({ data: [] }));
            let topArgsPromise = api.get('/analytics/top-arguments-per-debate').catch(() => ({ data: [] }));

            if (activeUser) {
                // Fetch personalized debate data instead
                resultsPromise = api.get(`/analytics/user/${activeUser.user_id}/debate-votes`).catch(() => ({ data: [] }));
                regionalPromise = api.get(`/analytics/user/${activeUser.user_id}/voter-regions`).catch(() => ({ data: [] }));
                topArgsPromise = api.get(`/analytics/user/${activeUser.user_id}/top-arguments`).catch(() => ({ data: [] }));
            }

            const [
                resultsRes,
                regionalRes,
                topArgsRes
            ] = await Promise.all([
                resultsPromise,
                regionalPromise,
                topArgsPromise
            ]);

            setDebateResults(resultsRes.data);
            setRegionalBreakdown(regionalRes.data);
            setTopArguments(topArgsRes.data);
        } catch (error) {
            addToast('Error loading analytics data', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Analytics Dashboard</h1>
                <p className="text-slate-500 mt-1">Insights into platform engagement, debates, and top contributors.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Debate Results Chart (Personalized if logged in) */}
                <Card className="shadow-sm">
                    <CardHeader className="bg-slate-50 border-b border-slate-100 flex flex-row items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-primary-600" />
                        <CardTitle>{activeUser ? 'Your Debates (For vs Against)' : 'Debate Vote Totals (For vs Against)'}</CardTitle>
                    </CardHeader>
                    <CardContent className="h-80 pt-6">
                        {debateResults.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={[...debateResults].sort((a, b) => (b.total_for + b.total_against) - (a.total_for + a.total_against)).slice(0, 5)} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="title" tick={{ fontSize: 12 }} tickMargin={10} width={150} />
                                    <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                                    <Tooltip
                                        cursor={{ fill: '#f1f5f9' }}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                                    <Bar dataKey="total_for" name="Votes For" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={50} />
                                    <Bar dataKey="total_against" name="Votes Against" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={50} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-slate-400">Not enough data to display</div>
                        )}
                    </CardContent>
                </Card>

                {/* Regional Breakdown Chart */}
                <Card className="shadow-sm">
                    <CardHeader className="bg-slate-50 border-b border-slate-100 flex flex-row items-center gap-2">
                        <Map className="w-5 h-5 text-primary-600" />
                        <CardTitle>{activeUser ? 'Voter Regions (Your Debates)' : 'Regional Vote Breakdown'}</CardTitle>
                    </CardHeader>
                    <CardContent className="h-80 pt-6">
                        {regionalBreakdown.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={regionalBreakdown} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="region" tick={{ fontSize: 12 }} tickMargin={10} />
                                    <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                                    <Tooltip
                                        cursor={{ fill: '#f1f5f9' }}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                                    <Bar dataKey="total_votes" name="Total Votes" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={50} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-slate-400">Not enough data to display</div>
                        )}
                    </CardContent>
                </Card>

            </div>

            <div className="grid grid-cols-1 gap-6">

                {/* Top Arguments */}
                <Card className="shadow-sm">
                    <CardHeader className="bg-slate-50 border-b border-slate-100 flex flex-row items-center gap-2">
                        <Users className="w-5 h-5 text-primary-600" />
                        <CardTitle>{activeUser ? 'Your Highest Rated Arguments' : 'Highest Rated Arguments'}</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        {topArguments.length > 0 ? (
                            <div className="divide-y divide-slate-100">
                                {topArguments.slice(0, 5).map((arg, index) => (
                                    <div key={arg.argument_id || index} className="p-5 hover:bg-slate-50 transition-colors">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="text-xs font-bold px-2 py-0.5 rounded-sm bg-blue-100 text-blue-700">
                                                        Top Argument
                                                    </span>
                                                    <span className="text-xs text-slate-500 truncate max-w-[200px]" title={arg.debate_context || 'Debate Context'}>
                                                        {arg.debate_context || 'Debate Context'}
                                                    </span>
                                                </div>
                                                <p className="text-slate-800 text-sm leading-relaxed line-clamp-2">"{arg.content}"</p>
                                            </div>
                                            <div className="flex flex-col items-center justify-center bg-slate-100 rounded-lg p-3 min-w-[60px]">
                                                <span className="text-sm font-medium text-slate-500 mb-1">Score</span>
                                                <span className="text-xl font-bold text-slate-800">{arg.score}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-8 text-center text-slate-400">No arguments found</div>
                        )}
                    </CardContent>
                </Card>

            </div>
        </div>
    );
}
