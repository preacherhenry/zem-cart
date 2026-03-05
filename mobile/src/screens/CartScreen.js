import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, Alert } from 'react-native';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { COLORS, SIZES } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';


const CartScreen = ({ navigation }) => {
    const { cartItems, removeFromCart, updateQuantity, getTotal } = useCart();
    const { user } = useAuth();

    const handleCheckout = () => {
        if (!user) {
            Alert.alert('Login Required', 'Please login to place an order');
            return;
        }
        if (cartItems.length === 0) {
            Alert.alert('Empty Cart', 'Your cart is empty');
            return;
        }
        navigation.navigate('Checkout');
    };

    const renderItem = ({ item }) => (
        <View style={styles.itemContainer}>
            <Image
                source={{ uri: item.image_url || 'https://via.placeholder.com/150' }}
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
                        <Text style={styles.checkoutText}>Proceed to Checkout</Text>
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
