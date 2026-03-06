import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api/axios';
import { useUser } from '../context/UserContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/Card';
import { ThumbsUp, ThumbsDown, Lock, ShieldAlert, ArrowLeft } from 'lucide-react';

export function DebateDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { activeUser } = useUser();
    const { addToast } = useToast();

    const [debate, setDebate] = useState(null);
    const [argumentsList, setArgumentsList] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const [newArgument, setNewArgument] = useState('');
    const [isFor, setIsFor] = useState(true);
    const [isSubmittingArg, setIsSubmittingArg] = useState(false);
    const [isClosing, setIsClosing] = useState(false);

    useEffect(() => {
        fetchDebateData();
    }, [id]);

    const fetchDebateData = async () => {
        try {
            setIsLoading(true);
            const debatesRes = await api.get('/debates/?limit=100');
            const currentDebate = debatesRes.data.find(d => Number(d.debate_id) === Number(id));

            if (!currentDebate) {
                addToast('Debate not found.', 'error');
                navigate('/debates');
                return;
            }
            setDebate(currentDebate);

            const argsRes = await api.get('/arguments/');
            const relatedArgs = argsRes.data.filter(a => a.debate_id === parseInt(id));

            // Fetch live scores
            const [debateScoresRes, argScoresRes] = await Promise.all([
                api.get('/analytics/debate-results').catch(() => ({ data: [] })),
                api.get('/analytics/argument-scores').catch(() => ({ data: [] }))
            ]);

            const dScore = debateScoresRes.data.find(d => Number(d.debate_id) === Number(id));
            if (dScore) {
                currentDebate.total_for_votes = dScore.total_for || 0;
                currentDebate.total_against_votes = dScore.total_against || 0;
            }

            const mappedArgs = relatedArgs.map(arg => {
                const liveScore = argScoresRes.data.find(a => Number(a.argument_id) === Number(arg.argument_id));
                return {
                    ...arg,
                    score: liveScore ? liveScore.score : 0
                };
            });

            setDebate(currentDebate);
            setArgumentsList(mappedArgs);
        } catch (error) {
            addToast('Error fetching debate data', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCloseDebate = async () => {
        if (!activeUser) return addToast('Please select a user first', 'warning');

        try {
            setIsClosing(true);
            await api.put(`/debates/${id}/close`);
            addToast('Debate closed successfully', 'success');
            fetchDebateData();
        } catch (error) {
            addToast(error.response?.data?.detail || 'Failed to close debate', 'error');
        } finally {
            setIsClosing(false);
        }
    };

    const handleVoteDebate = async (voteFor) => {
        if (!activeUser) return addToast('Please select a user to vote', 'warning');

        try {
            await api.post('/votes/debate/', {
                debate_id: parseInt(id),
                user_id: activeUser.user_id,
                vote_choice: voteFor ? "FOR" : "AGAINST"
            });
            addToast('Vote registered on debate!', 'success');
            fetchDebateData();
        } catch (error) {
            addToast(error.response?.data?.detail || 'Failed to vote on debate', 'error');
        }
    };

    const handleVoteArgument = async (argumentId, isUpvote) => {
        if (!activeUser) return addToast('Please select a user to vote', 'warning');

        try {
            await api.post('/votes/argument/', {
                argument_id: argumentId,
                user_id: activeUser.user_id,
                vote_type: isUpvote ? "UP" : "DOWN"
            });
            addToast('Vote registered on argument!', 'success');
            fetchDebateData();
        } catch (error) {
            addToast(error.response?.data?.detail || 'Failed to vote on argument', 'error');
        }
    };

    const handleCreateArgument = async (e) => {
        e.preventDefault();
        if (!activeUser) return addToast('Please select a user first', 'warning');
        if (!newArgument.trim()) return addToast('Argument content cannot be empty', 'warning');

        try {
            setIsSubmittingArg(true);
            await api.post('/arguments/', {
                content: newArgument,
                stance: isFor ? "FOR" : "AGAINST",
                debate_id: parseInt(id),
                user_id: activeUser.user_id
            });
            addToast('Argument created successfully', 'success');
            setNewArgument('');
            fetchDebateData();
        } catch (error) {
            addToast(error.response?.data?.detail || 'Failed to create argument', 'error');
        } finally {
            setIsSubmittingArg(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    if (!debate) return null;

    const isClosed = debate.status === 'CLOSED';
    const isOwnDebate = activeUser && activeUser.user_id === debate.created_by;

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <button
                onClick={() => navigate('/debates')}
                className="text-slate-500 hover:text-slate-800 flex items-center gap-2 text-sm font-medium transition-colors mb-4"
            >
                <ArrowLeft className="w-4 h-4" /> Back to Debates
            </button>

            {/* Debate Header */}
            <Card className="border-t-4 border-t-primary-500">
                <CardContent className="p-8">
                    <div className="flex justify-between items-start mb-4">
                        <h1 className="text-3xl font-extrabold text-slate-900">{debate.title}</h1>
                        {isClosed ? (
                            <span className="flex items-center px-3 py-1.5 rounded-full text-sm font-bold bg-red-100 text-red-800">
                                <Lock className="w-4 h-4 mr-1.5" /> CLOSED
                            </span>
                        ) : (
                            <span className="flex items-center px-3 py-1.5 rounded-full text-sm font-bold bg-emerald-100 text-emerald-800">
                                OPEN
                            </span>
                        )}
                    </div>
                    <p className="text-lg text-slate-600 mb-8">{debate.description}</p>

                    <div className="grid grid-cols-2 gap-4 pb-6 border-b border-slate-100">
                        <div className="bg-emerald-50 rounded-xl p-6 text-center shadow-sm border border-emerald-100">
                            <div className="text-emerald-800 text-sm font-semibold uppercase tracking-wider mb-2">For</div>
                            <div className="text-4xl font-black text-emerald-600 mb-4">{debate.total_for_votes || 0}</div>
                            <Button
                                variant="success"
                                className="w-full"
                                onClick={() => handleVoteDebate(true)}
                                disabled={isClosed || isOwnDebate}
                                title={isOwnDebate ? "You cannot vote on your own debate" : "Vote For"}
                            >
                                <ThumbsUp className="w-4 h-4 mr-2" /> Vote For
                            </Button>
                        </div>
                        <div className="bg-red-50 rounded-xl p-6 text-center shadow-sm border border-red-100">
                            <div className="text-red-800 text-sm font-semibold uppercase tracking-wider mb-2">Against</div>
                            <div className="text-4xl font-black text-red-600 mb-4">{debate.total_against_votes || 0}</div>
                            <Button
                                variant="danger"
                                className="w-full"
                                onClick={() => handleVoteDebate(false)}
                                disabled={isClosed || isOwnDebate}
                                title={isOwnDebate ? "You cannot vote on your own debate" : "Vote Against"}
                            >
                                <ThumbsDown className="w-4 h-4 mr-2" /> Vote Against
                            </Button>
                        </div>
                    </div>

                    <div className="pt-6 flex justify-between items-center text-sm text-slate-500">
                        <span>Started: {new Date(debate.created_at).toLocaleString()}</span>
                        {!isClosed && isOwnDebate && (
                            <Button
                                variant="secondary"
                                onClick={handleCloseDebate}
                                isLoading={isClosing}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                            >
                                <ShieldAlert className="w-4 h-4 mr-2" /> Close Debate
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Arguments Section */}
            <div className="space-y-6">
                <h2 className="text-2xl font-bold text-slate-900 border-b border-slate-200 pb-2">Arguments</h2>

                {/* Create Argument */}
                {!isClosed && (
                    <Card className="bg-slate-50 border-slate-200 shadow-none">
                        <CardContent className="p-6">
                            <h3 className="text-lg font-semibold text-slate-800 mb-4">Add Your Argument</h3>
                            <form onSubmit={handleCreateArgument} className="space-y-4">
                                <div>
                                    <textarea
                                        rows="3"
                                        className="w-full rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm border p-3 bg-white"
                                        placeholder="State your argument clearly..."
                                        value={newArgument}
                                        onChange={(e) => setNewArgument(e.target.value)}
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4 bg-white p-2 rounded-lg border border-slate-200 shadow-sm">
                                        <label className="flex items-center gap-2 cursor-pointer px-3 py-1.5 rounded-md transition-colors hover:bg-emerald-50">
                                            <input
                                                type="radio"
                                                name="stance"
                                                className="text-emerald-600 focus:ring-emerald-500"
                                                checked={isFor}
                                                onChange={() => setIsFor(true)}
                                            />
                                            <span className="text-sm font-medium text-slate-700">For</span>
                                        </label>
                                        <div className="w-px h-6 bg-slate-200"></div>
                                        <label className="flex items-center gap-2 cursor-pointer px-3 py-1.5 rounded-md transition-colors hover:bg-red-50">
                                            <input
                                                type="radio"
                                                name="stance"
                                                className="text-red-600 focus:ring-red-500"
                                                checked={!isFor}
                                                onChange={() => setIsFor(false)}
                                            />
                                            <span className="text-sm font-medium text-slate-700">Against</span>
                                        </label>
                                    </div>
                                    <Button type="submit" isLoading={isSubmittingArg}>
                                        Submit Argument
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                )}

                {/* Arguments List */}
                <div className="space-y-4">
                    {argumentsList.length === 0 ? (
                        <p className="text-slate-500 italic text-center py-8">No arguments have been submitted yet.</p>
                    ) : (
                        argumentsList.map((arg) => {
                            const isOwnArgument = activeUser && activeUser.user_id === arg.user_id;

                            return (
                                <Card
                                    key={arg.argument_id}
                                    className={`border-l-4 ${arg.stance === 'FOR' ? 'border-l-emerald-500' : 'border-l-red-500'}`}
                                >
                                    <CardContent className="p-5 flex gap-4 items-start">
                                        <div className="flex flex-col items-center gap-1 min-w-[3rem] p-2 bg-slate-50 rounded-lg border border-slate-100">
                                            <button
                                                onClick={() => handleVoteArgument(arg.argument_id, true)}
                                                disabled={isClosed || isOwnArgument}
                                                title={isOwnArgument ? "You cannot vote on your own argument" : "Upvote"}
                                                className="p-1 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <ThumbsUp className="w-4 h-4" />
                                            </button>
                                            <span className="font-bold text-slate-700 text-sm py-1">{arg.score || 0}</span>
                                            <button
                                                onClick={() => handleVoteArgument(arg.argument_id, false)}
                                                disabled={isClosed || isOwnArgument}
                                                title={isOwnArgument ? "You cannot vote on your own argument" : "Downvote"}
                                                className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <ThumbsDown className="w-4 h-4" />
                                            </button>
                                        </div>

                                        <div className="flex-1 min-w-0 pt-1">
                                            <p className="text-slate-800 text-base leading-relaxed whitespace-pre-wrap">{arg.content}</p>
                                            <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                                                <span className={`font-semibold px-2 py-0.5 rounded-sm ${arg.stance === 'FOR' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                                    {arg.stance === 'FOR' ? 'Argues FOR' : 'Argues AGAINST'}
                                                </span>
                                                {isOwnArgument ? (
                                                    <span>(You)</span>
                                                ) : (
                                                    <span></span>
                                                )}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}
