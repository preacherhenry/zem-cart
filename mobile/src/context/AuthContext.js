import React, { createContext, useState, useEffect, useContext } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, addDoc } from 'firebase/firestore';
import { auth, db } from '../../firebaseConfig';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setUser(user);
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    const saveAddress = async (newAddress) => {
        if (!user) return;
        try {
            const addressRef = collection(db, 'users', user.uid, 'addresses');
            await addDoc(addressRef, newAddress);
        } catch (error) {
            console.error("Error saving address: ", error);
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, saveAddress }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
