import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../../firebaseConfig';
import { useAuth } from '../context/AuthContext';
import { COLORS, SIZES } from '../constants/theme';

const ProfileScreen = ({ navigation }) => {
    const { user } = useAuth();

    const handleLogout = async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{user?.email?.charAt(0).toUpperCase()}</Text>
                </View>
                <Text style={styles.email}>{user?.email}</Text>
            </View>

            <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('OrderHistory')}>
                <Text style={styles.menuItemText}>My Orders</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem}>
                <Text style={styles.menuItemText}>Manage Addresses</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem}>
                <Text style={styles.menuItemText}>Settings</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.menuItem, styles.logoutButton]} onPress={handleLogout}>
                <Text style={[styles.menuItemText, styles.logoutText]}>Logout</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.white,
        padding: SIZES.medium,
    },
    header: {
        alignItems: 'center',
        marginBottom: SIZES.extraLarge * 2,
        marginTop: SIZES.extraLarge,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: COLORS.secondary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SIZES.medium,
    },
    avatarText: {
        fontSize: 30,
        color: COLORS.white,
        fontWeight: 'bold',
    },
    email: {
        fontSize: SIZES.medium,
        color: COLORS.darkGray,
    },
    menuItem: {
        padding: SIZES.medium,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.gray,
    },
    menuItemText: {
        fontSize: SIZES.medium,
        color: COLORS.black,
    },
    logoutButton: {
        marginTop: SIZES.extraLarge,
        borderBottomWidth: 0,
    },
    logoutText: {
        color: COLORS.error,
        textAlign: 'center',
        fontWeight: 'bold',
    },
});

export default ProfileScreen;
