import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { MessageSquare, BarChart2, User as UserIcon, LogOut } from 'lucide-react';
import { Button } from './Button';

export function Navbar() {
    const { activeUser, selectUser } = useUser();
    const navigate = useNavigate();

    const handleLogout = () => {
        selectUser(null);
        navigate('/login');
    };

    return (
        <nav className="bg-white border-b border-slate-200 sticky top-0 z-40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16 items-center">
                    {/* Logo & Links */}
                    <div className="flex items-center gap-8">
                        <Link to="/" className="flex items-center gap-2">
                            <MessageSquare className="h-6 w-6 text-primary-600" />
                            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-primary-800">
                                ArguNet
                            </span>
                        </Link>

                        <div className="hidden md:flex space-x-4">
                            <NavLink
                                to="/debates"
                                className={({ isActive }) => `flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${isActive ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                            >
                                Debates
                            </NavLink>
                            <NavLink
                                to="/analytics"
                                className={({ isActive }) => `flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${isActive ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                            >
                                <BarChart2 className="w-4 h-4 mr-2" />
                                Analytics
                            </NavLink>
                            {activeUser && (
                                <NavLink
                                    to="/profile"
                                    className={({ isActive }) => `flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${isActive ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                                >
                                    <UserIcon className="w-4 h-4 mr-2" />
                                    Profile
                                </NavLink>
                            )}
                        </div>
                    </div>

                    {/* User Info & Logout */}
                    <div className="flex items-center gap-4">
                        {activeUser && (
                            <>
                                <Link to="/profile" className="flex items-center gap-2 text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-full text-sm font-medium border border-slate-200 transition-colors">
                                    <UserIcon className="w-4 h-4 text-slate-500" />
                                    <span>{activeUser.name}</span>
                                </Link>
                                <Button variant="ghost" size="sm" onClick={handleLogout} className="text-slate-500 hover:text-red-600">
                                    <LogOut className="w-4 h-4 mr-1.5" /> Logout
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
