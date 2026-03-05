import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS, SIZES } from '../constants/theme';
import { API_BASE_URL } from '../constants/config';

const OrderHistoryScreen = ({ navigation }) => {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/orders.php?user_id=${user.id}`);
            const data = await response.json();
            if (Array.isArray(data)) {
                const formattedData = data.map(order => ({
                    ...order,
                    totalAmount: parseFloat(order.total_amount),
                    createdAt: new Date(order.created_at).toLocaleDateString()
                }));
                setOrders(formattedData);
            } else {
                setOrders([]);
            }
        } catch (error) {
            console.error("Error fetching orders: ", error);
        } finally {
            setLoading(false);
        }
    };

    const renderOrderItem = ({ item }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('OrderDetails', { order: item })}
        >
            <View style={styles.header}>
                <Text style={styles.orderId}>Order #{String(item.id).slice(0, 8)}</Text>
                <Text style={styles.date}>{item.createdAt}</Text>
            </View>
            <View style={styles.row}>
                <Text style={styles.status}>{item.status.toUpperCase()}</Text>
                <Text style={styles.total}>K{item.totalAmount.toFixed(2)}</Text>
            </View>
            <Text style={styles.itemsCount}>{item.item_count || 0} Items</Text>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={orders}
                renderItem={renderOrderItem}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={styles.center}>
                        <Text>No orders found.</Text>
                    </View>
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.gray,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    list: {
        padding: SIZES.medium,
    },
    card: {
        backgroundColor: COLORS.white,
        padding: SIZES.medium,
        borderRadius: SIZES.small,
        marginBottom: SIZES.medium,
        elevation: 2,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: SIZES.small,
    },
    orderId: {
        fontWeight: 'bold',
        fontSize: SIZES.medium,
    },
    date: {
        color: COLORS.darkGray,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SIZES.small,
    },
    status: {
        color: COLORS.primary,
        fontWeight: 'bold',
    },
    total: {
        fontWeight: 'bold',
        fontSize: SIZES.large,
    },
    itemsCount: {
        color: COLORS.darkGray,
    },
});

export default OrderHistoryScreen;
