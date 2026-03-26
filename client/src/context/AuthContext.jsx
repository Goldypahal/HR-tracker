import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext({
    user: null,
    role: null,
    loginUser: (data) => { },
    loginAdmin: (data) => { },
    logout: () => { },
    deleteAccount: () => { }
});

const SESSION_TIMEOUT = 10 * 24 * 60 * 60 * 1000; // 10 days

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem('hr_user_session');
        const lastSeen = localStorage.getItem('hr_session_last_seen');

        if (saved && lastSeen) {
            if (Date.now() - parseInt(lastSeen) > SESSION_TIMEOUT) {
                localStorage.removeItem('hr_user_session');
                localStorage.removeItem('hr_user_role');
                localStorage.removeItem('hr_session_last_seen');
                return null;
            }
            return JSON.parse(saved);
        }
        return null;
    });

    const [role, setRole] = useState(() => localStorage.getItem('hr_user_role') || null);

    // Update last seen on activity
    useEffect(() => {
        if (!user) return;

        const updateActivity = () => {
            localStorage.setItem('hr_session_last_seen', Date.now().toString());
        };

        // Events that count as "seeing the app"
        window.addEventListener('mousemove', updateActivity);
        window.addEventListener('keydown', updateActivity);
        window.addEventListener('click', updateActivity);
        window.addEventListener('scroll', updateActivity);
        window.addEventListener('focus', updateActivity);

        updateActivity(); // Init

        return () => {
            window.removeEventListener('mousemove', updateActivity);
            window.removeEventListener('keydown', updateActivity);
            window.removeEventListener('click', updateActivity);
            window.removeEventListener('scroll', updateActivity);
            window.removeEventListener('focus', updateActivity);
        };
    }, [user]);

    const loginUser = (userData) => {
        setUser(userData);
        setRole('user');
        localStorage.setItem('hr_user_session', JSON.stringify(userData));
        localStorage.setItem('hr_user_role', 'user');
        localStorage.setItem('hr_session_last_seen', Date.now().toString());
    };

    const loginAdmin = (adminData) => {
        setUser(adminData);
        setRole('admin');
        localStorage.setItem('hr_user_session', JSON.stringify(adminData));
        localStorage.setItem('hr_user_role', 'admin');
        localStorage.setItem('hr_session_last_seen', Date.now().toString());
    };

    const logout = () => {
        setUser(null);
        setRole(null);
        localStorage.removeItem('hr_user_session');
        localStorage.removeItem('hr_user_role');
        localStorage.removeItem('hr_session_last_seen');
    };

    const deleteAccount = () => {
        if (window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
            logout();
            localStorage.clear();
            alert("Account deleted successfully.");
            window.location.href = "/";
        }
    };

    return (
        <AuthContext.Provider value={{ user, role, loginUser, loginAdmin, logout, deleteAccount }}>
            {children}
        </AuthContext.Provider>
    );
};


export const useAuth = () => useContext(AuthContext);
