/* @refresh reload */
import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('client_token'));
    const [loading, setLoading] = useState(true);

    const api = axios.create({
        baseURL: API_BASE_URL,
    });

    api.interceptors.request.use(config => {
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    });

    useEffect(() => {
        if (token && !user) {
            api.get('/auth/me')
                .then(res => setUser(res.data))
                .catch(() => logout())
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, [token, user]);

    const register = async (userData) => {
        const res = await api.post('/auth/register', userData);
        return res.data;
    };

    const login = async (identifier, password) => {
        const formData = new FormData();
        formData.append('username', identifier);
        formData.append('password', password);

        const res = await api.post('/auth/login', formData);
        const { access_token, user: userData } = res.data;

        setToken(access_token);
        setUser(userData);
        localStorage.setItem('client_token', access_token);
        return userData;
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('client_token');
    };

    return (
        <AuthContext.Provider value={{ user, token, register, login, logout, loading, api }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
