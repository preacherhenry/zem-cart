import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { COLORS, SIZES } from '../constants/theme';

const OrderDetailsScreen = ({ route }) => {
    const { order } = route.params;

    return (
        <ScrollView style={styles.container}>
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Order Status</Text>
                <Text style={styles.status}>{order.status.toUpperCase()}</Text>
                <Text>Placed on: {order.createdAt}</Text>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Items</Text>
                {order.items.map((item, index) => (
                    <View key={index} style={styles.itemRow}>
                        <Text>{item.quantity}x {item.name}</Text>
                        <Text>K{(item.price * item.quantity).toFixed(2)}</Text>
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
                    <Text style={styles.totalText}>K{order.totalAmount.toFixed(2)}</Text>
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
});

export default OrderDetailsScreen;
