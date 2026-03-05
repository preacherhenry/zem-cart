import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../constants/config';

// Wraps fetch with a timeout so requests don't hang forever
const fetchWithTimeout = (url, options, timeoutMs = 10000) => {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Request timed out')), timeoutMs);
        fetch(url, options)
            .then(resolve)
            .catch(reject)
            .finally(() => clearTimeout(timer));
    });
};

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = async () => {
        try {
            const storedUser = await AsyncStorage.getItem('@user_data');
            if (storedUser) {
                setUser(JSON.parse(storedUser));
            }
        } catch (error) {
            console.error('Failed to load user:', error);
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        try {
            const response = await fetchWithTimeout(`${API_BASE_URL}/auth.php?action=login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();
            if (data.user) {
                await AsyncStorage.setItem('@user_data', JSON.stringify(data.user));
                setUser(data.user);
                return { success: true };
            }
            return { success: false, error: data.error || 'Login failed' };
        } catch (error) {
            return { success: false, error: error.message === 'Request timed out' ? 'Server not responding. Check your connection.' : 'Network error. Please try again.' };
        }
    };

    const register = async (userData) => {
        try {
            const response = await fetchWithTimeout(`${API_BASE_URL}/auth.php?action=register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });
            const data = await response.json();
            if (data.message) {
                return { success: true };
            }
            return { success: false, error: data.error || 'Registration failed' };
        } catch (error) {
            return { success: false, error: error.message === 'Request timed out' ? 'Server not responding. Check your connection.' : 'Network error. Please try again.' };
        }
    };

    const logout = async () => {
        await AsyncStorage.removeItem('@user_data');
        setUser(null);
    };

    const saveAddress = async (newAddress) => {
        if (!user) return;
        try {
            const response = await fetch(`${API_BASE_URL}/orders.php?action=saveAddress`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...newAddress, user_id: user.id })
            });
            return await response.json();
        } catch (error) {
            console.error("Error saving address: ", error);
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, saveAddress }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
