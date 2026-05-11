/* @refresh reload */
import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('admin_token'));
    const [loading, setLoading] = useState(true);

    const api = React.useMemo(() => {
        const instance = axios.create({
            baseURL: API_BASE_URL,
        });

        instance.interceptors.request.use(config => {
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        });
        return instance;
    }, [token]);

    useEffect(() => {
        if (token && !user) {
            // Validate token or get user profile
            api.get('/auth/me')
                .then(res => setUser(res.data))
                .catch(() => logout())
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, [token, user]);

    const login = async (email, password) => {
        const formData = new FormData();
        formData.append('username', email);
        formData.append('password', password);

        const res = await api.post('/auth/token', formData);
        const { access_token, user: userData } = res.data;

        if (userData.role !== 'admin' && userData.role !== 'superadmin') {
            throw new Error("Accès refusé : vous n'êtes pas administrateur");
        }

        setToken(access_token);
        setUser(userData);
        localStorage.setItem('admin_token', access_token);
        return userData;
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('admin_token');
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, loading, api }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
