import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { COLORS, SIZES } from '../constants/theme';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebaseConfig';
import { Picker } from '@react-native-picker/picker';

const CheckoutScreen = ({ navigation }) => {
    const { cartItems, getTotal, clearCart } = useCart();
    const { user, saveAddress } = useAuth();

    const [address, setAddress] = useState({
        street: '',
        city: '',
        phone: ''
    });
    const [paymentMethod, setPaymentMethod] = useState('MTN Money');
    const [loading, setLoading] = useState(false);

    const handlePlaceOrder = async () => {
        if (!address.street || !address.city || !address.phone) {
            Alert.alert('Error', 'Please fill in all address fields');
            return;
        }

        setLoading(true);

        try {
            // Save address for future use (optional enhancement: check if exists first)
            await saveAddress(address);

            const orderData = {
                userId: user.uid,
                userEmail: user.email,
                items: cartItems.map(item => ({
                    productId: item.id,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity,
                    imageUrl: item.imageUrl || ''
                })),
                totalAmount: getTotal(),
                shippingAddress: address,
                paymentMethod: paymentMethod,
                status: 'pending',
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            };

            await addDoc(collection(db, 'orders'), orderData);
            clearCart();
            Alert.alert(
                'Order Placed!',
                `Your order has been placed successfully via ${paymentMethod}.`,
                [{ text: 'OK', onPress: () => navigation.navigate('HomeTab') }]
            );
        } catch (error) {
            console.error('Error placing order:', error);
            Alert.alert('Error', 'Failed to place order. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (cartItems.length === 0) {
        return (
            <View style={styles.center}>
                <Text>Your cart is empty.</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Delivery Address</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Street Address"
                    value={address.street}
                    onChangeText={(text) => setAddress({ ...address, street: text })}
                />
                <TextInput
                    style={styles.input}
                    placeholder="City"
                    value={address.city}
                    onChangeText={(text) => setAddress({ ...address, city: text })}
                />
                <TextInput
                    style={styles.input}
                    placeholder="Phone Number"
                    keyboardType="phone-pad"
                    value={address.phone}
                    onChangeText={(text) => setAddress({ ...address, phone: text })}
                />
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Payment Method</Text>
                <View style={styles.pickerContainer}>
                    <Picker
                        selectedValue={paymentMethod}
                        onValueChange={(itemValue) => setPaymentMethod(itemValue)}
                    >
                        <Picker.Item label="MTN Money" value="MTN Money" />
                        <Picker.Item label="Airtel Money" value="Airtel Money" />
                        <Picker.Item label="Card Payment" value="Card" />
                        <Picker.Item label="Cash on Delivery" value="COD" />
                    </Picker>
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Order Summary</Text>
                <View style={styles.row}>
                    <Text>Subtotal</Text>
                    <Text>K{getTotal().toFixed(2)}</Text>
                </View>
                <View style={styles.row}>
                    <Text>Delivery Fee</Text>
                    <Text>K20.00</Text>
                </View>
                <View style={[styles.row, styles.totalRow]}>
                    <Text style={styles.totalText}>Total</Text>
                    <Text style={styles.totalText}>K{(getTotal() + 20).toFixed(2)}</Text>
                </View>
            </View>

            <TouchableOpacity
                style={[styles.button, loading && styles.disabledButton]}
                onPress={handlePlaceOrder}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color={COLORS.white} />
                ) : (
                    <Text style={styles.buttonText}>Confirm Order</Text>
                )}
            </TouchableOpacity>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.gray,
        padding: SIZES.medium,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    section: {
        backgroundColor: COLORS.white,
        padding: SIZES.medium,
        borderRadius: SIZES.small,
        marginBottom: SIZES.medium,
    },
    sectionTitle: {
        fontSize: SIZES.large,
        fontWeight: 'bold',
        marginBottom: SIZES.medium,
        color: COLORS.primary,
    },
    input: {
        borderWidth: 1,
        borderColor: COLORS.lightGray,
        borderRadius: SIZES.small,
        padding: SIZES.small,
        marginBottom: SIZES.small,
    },
    pickerContainer: {
        borderWidth: 1,
        borderColor: COLORS.lightGray,
        borderRadius: SIZES.small,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: SIZES.small,
    },
    totalRow: {
        marginTop: SIZES.small,
        borderTopWidth: 1,
        borderTopColor: COLORS.lightGray,
        paddingTop: SIZES.small,
    },
    totalText: {
        fontWeight: 'bold',
        fontSize: SIZES.large,
    },
    button: {
        backgroundColor: COLORS.primary,
        padding: SIZES.medium,
        borderRadius: SIZES.small,
        alignItems: 'center',
        marginBottom: 50,
    },
    disabledButton: {
        backgroundColor: COLORS.lightGray,
    },
    buttonText: {
        color: COLORS.white,
        fontWeight: 'bold',
        fontSize: SIZES.medium,
    },
});

export default CheckoutScreen;
