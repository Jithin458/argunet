import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../api/axios';

const UserContext = createContext(undefined);

export function UserProvider({ children }) {
    const [users, setUsers] = useState([]);
    const [activeUser, setActiveUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // Load active user from localStorage on initial render
    useEffect(() => {
        const savedUserId = localStorage.getItem('activeUserId');
        fetchUsers(savedUserId);
    }, []);

    const fetchUsers = async (savedUserId) => {
        try {
            setIsLoading(true);
            const response = await api.get('/users/');
            setUsers(response.data);

            if (savedUserId) {
                const user = response.data.find(u => Number(u.user_id) === Number(savedUserId));
                if (user) {
                    setActiveUser(user);
                }
            }
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const selectUser = (user) => {
        setActiveUser(user);
        if (user) {
            localStorage.setItem('activeUserId', user.user_id.toString());
        } else {
            localStorage.removeItem('activeUserId');
        }
    };

    const createUser = async (name, email, password, region, age_group) => {
        try {
            const response = await api.post('/users/', { name, email, password, region, age_group });
            setUsers([...users, response.data]);
            selectUser(response.data);
            return { success: true, data: response.data };
        } catch (error) {
            let errorMessage = 'Failed to create user';
            if (error.response?.data) {
                if (typeof error.response.data.detail === 'string') {
                    errorMessage = error.response.data.detail;
                } else if (Array.isArray(error.response.data.detail)) {
                    // Handle validation errors from FastAPI
                    errorMessage = error.response.data.detail[0]?.msg || 'Validation Error';
                }
            }
            return { success: false, error: errorMessage };
        }
    };

    const loginUser = async (email, password) => {
        try {
            const response = await api.post('/users/login', { email, password });
            const user = response.data;
            selectUser(user);
            // Since we aren't fetching all users initially for login drop down anymore, make sure it's in the list
            if (!users.find(u => u.user_id === user.user_id)) {
                setUsers([...users, user]);
            }
            return { success: true, data: user };
        } catch (error) {
            let errorMessage = 'Failed to log in';
            if (error.response?.data?.detail) {
                errorMessage = error.response.data.detail;
            }
            return { success: false, error: errorMessage };
        }
    };

    return (
        <UserContext.Provider value={{ users, activeUser, selectUser, isLoading, createUser, loginUser, fetchUsers }}>
            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
}
