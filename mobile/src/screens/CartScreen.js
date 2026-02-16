import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, Alert } from 'react-native';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { COLORS, SIZES } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebaseConfig';


const CartScreen = () => {
    const { cartItems, removeFromCart, updateQuantity, getTotal, clearCart } = useCart();
    const { user } = useAuth();

    const handleCheckout = async () => {
        if (!user) {
            Alert.alert('Error', 'Please login to place an order');
            return;
        }

        if (cartItems.length === 0) {
            Alert.alert('Error', 'Your cart is empty');
            return;
        }

        try {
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
                status: 'pending',
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            };

            await addDoc(collection(db, 'orders'), orderData);
            clearCart();
            Alert.alert('Success', 'Order placed successfully!');
        } catch (error) {
            console.error('Error placing order:', error);
            Alert.alert('Error', 'Failed to place order. Please try again.');
        }
    };

    const renderItem = ({ item }) => (
        <View style={styles.itemContainer}>
            <Image
                source={{ uri: item.imageUrl || 'https://via.placeholder.com/150' }}
                style={styles.image}
            />
            <View style={styles.details}>
                <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.price}>K{item.price}</Text>
                <View style={styles.quantityContainer}>
                    <TouchableOpacity onPress={() => updateQuantity(item.id, item.quantity - 1)}>
                        <Ionicons name="remove-circle-outline" size={24} color={COLORS.primary} />
                    </TouchableOpacity>
                    <Text style={styles.quantity}>{item.quantity}</Text>
                    <TouchableOpacity onPress={() => updateQuantity(item.id, item.quantity + 1)}>
                        <Ionicons name="add-circle-outline" size={24} color={COLORS.primary} />
                    </TouchableOpacity>
                </View>
            </View>
            <TouchableOpacity onPress={() => removeFromCart(item.id)} style={styles.removeButton}>
                <Ionicons name="trash-outline" size={24} color={COLORS.error} />
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={styles.container}>
            <FlatList
                data={cartItems}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={styles.center}>
                        <Text>Your cart is empty</Text>
                    </View>
                }
            />

            {cartItems.length > 0 && (
                <View style={styles.footer}>
                    <View style={styles.totalContainer}>
                        <Text style={styles.totalText}>Total:</Text>
                        <Text style={styles.totalAmount}>K{getTotal().toFixed(2)}</Text>
                    </View>
                    <TouchableOpacity style={styles.checkoutButton} onPress={handleCheckout}>
                        <Text style={styles.checkoutText}>Place Order</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.white,
    },
    list: {
        padding: SIZES.medium,
    },
    center: {
        alignItems: 'center',
        marginTop: 50,
    },
    itemContainer: {
        flexDirection: 'row',
        backgroundColor: COLORS.gray,
        borderRadius: SIZES.small,
        marginBottom: SIZES.medium,
        padding: SIZES.small,
        alignItems: 'center',
    },
    image: {
        width: 60,
        height: 60,
        borderRadius: SIZES.small,
        marginRight: SIZES.medium,
    },
    details: {
        flex: 1,
    },
    name: {
        fontWeight: 'bold',
        fontSize: SIZES.medium,
        marginBottom: SIZES.base,
    },
    price: {
        color: COLORS.secondary,
        fontWeight: 'bold',
    },
    quantityContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: SIZES.base,
    },
    quantity: {
        marginHorizontal: SIZES.small,
        fontSize: SIZES.medium,
    },
    removeButton: {
        padding: SIZES.small,
    },
    footer: {
        padding: SIZES.medium,
        borderTopWidth: 1,
        borderTopColor: COLORS.gray,
        backgroundColor: COLORS.white,
    },
    totalContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: SIZES.medium,
    },
    totalText: {
        fontSize: SIZES.large,
        fontWeight: 'bold',
    },
    totalAmount: {
        fontSize: SIZES.large,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    checkoutButton: {
        backgroundColor: COLORS.primary,
        padding: SIZES.medium,
        borderRadius: SIZES.small,
        alignItems: 'center',
    },
    checkoutText: {
        color: COLORS.white,
        fontWeight: 'bold',
        fontSize: SIZES.medium,
    },
});

export default CartScreen;
