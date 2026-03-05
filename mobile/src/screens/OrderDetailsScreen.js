import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { COLORS, SIZES } from '../constants/theme';
import { API_BASE_URL } from '../constants/config';

const OrderDetailsScreen = ({ route }) => {
    const { order: initialOrder } = route.params;
    const [order, setOrder] = useState(initialOrder);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrderDetails();
    }, []);

    const fetchOrderDetails = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/orders.php?order_id=${initialOrder.id}`);
            const data = await response.json();
            if (data && data.length > 0) {
                setItems(data);
                // The first item contains order level info too
                setOrder({
                    ...initialOrder,
                    ...data[0]
                });
            }
        } catch (error) {
            console.error("Error fetching order details: ", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Order Status</Text>
                <Text style={styles.status}>{order.status?.toUpperCase()}</Text>
                <Text>Placed on: {new Date(order.created_at).toLocaleDateString()}</Text>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Items</Text>
                {items.map((item, index) => (
                    <View key={index} style={styles.itemRow}>
                        <Text>{item.quantity}x {item.product_name}</Text>
                        <Text>K{(parseFloat(item.price) * item.quantity).toFixed(2)}</Text>
                    </View>
                ))}
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Shipping Details</Text>
                <Text>{order.shippingAddress?.street}</Text>
                <Text>{order.shippingAddress?.city}</Text>
                <Text>{order.shippingAddress?.phone}</Text>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Payment</Text>
                <Text>Method: {order.paymentMethod}</Text>
                <View style={[styles.row, styles.totalRow]}>
                    <Text style={styles.totalText}>Total</Text>
                    <Text style={styles.totalText}>K{parseFloat(order.total_amount || 0).toFixed(2)}</Text>
                </View>
            </View>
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
        backgroundColor: COLORS.gray,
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
        marginBottom: SIZES.small,
        color: COLORS.primary,
    },
    status: {
        fontSize: SIZES.medium,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: SIZES.small,
    },
    itemRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: SIZES.small,
        paddingBottom: SIZES.small,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.lightGray,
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
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default OrderDetailsScreen;
