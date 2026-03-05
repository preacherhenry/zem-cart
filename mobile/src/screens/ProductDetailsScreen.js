import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity } from 'react-native';
import { useCart } from '../context/CartContext';
import { COLORS, SIZES } from '../constants/theme';

const ProductDetailsScreen = ({ route, navigation }) => {
    const { product } = route.params;
    const { addToCart } = useCart();

    const [quantity, setQuantity] = React.useState(1);

    const handleAddToCart = () => {
        addToCart({ ...product, quantity });
        alert('Added to Cart!');
    };

    return (
        <View style={styles.container}>
            <ScrollView>
                <Image
                    source={{ uri: product.image_url || 'https://via.placeholder.com/150' }}
                    style={styles.image}
                />
                <View style={styles.content}>
                    <Text style={styles.name}>{product.name}</Text>
                    <Text style={styles.price}>K{product.price}</Text>
                    <Text style={styles.description}>{product.description || 'No description available.'}</Text>
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <View style={styles.quantityContainer}>
                    <Text style={styles.quantityLabel}>Quantity</Text>
                    <View style={styles.quantityControls}>
                        <TouchableOpacity onPress={() => setQuantity(Math.max(1, quantity - 1))} style={styles.quantityButton}>
                            <Text style={styles.quantityButtonText}>-</Text>
                        </TouchableOpacity>
                        <Text style={styles.quantityText}>{quantity}</Text>
                        <TouchableOpacity onPress={() => setQuantity(quantity + 1)} style={styles.quantityButton}>
                            <Text style={styles.quantityButtonText}>+</Text>
                        </TouchableOpacity>
                    </View>
                </View>
                <TouchableOpacity style={styles.button} onPress={handleAddToCart}>
                    <Text style={styles.buttonText}>Add to Cart</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.white,
    },
    image: {
        width: '100%',
        height: 300,
        resizeMode: 'cover',
    },
    content: {
        padding: SIZES.large,
    },
    name: {
        fontSize: SIZES.extraLarge,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: SIZES.small,
    },
    price: {
        fontSize: SIZES.large,
        color: COLORS.secondary,
        fontWeight: 'bold',
        marginBottom: SIZES.medium,
    },
    description: {
        fontSize: SIZES.medium,
        color: COLORS.darkGray,
        lineHeight: 24,
    },
    footer: {
        padding: SIZES.medium,
        borderTopWidth: 1,
        borderTopColor: COLORS.gray,
    },
    quantityContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SIZES.medium,
    },
    quantityLabel: {
        fontSize: SIZES.medium,
        fontWeight: 'bold',
    },
    quantityControls: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    quantityButton: {
        width: 30,
        height: 30,
        backgroundColor: COLORS.gray,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: SIZES.small,
    },
    quantityButtonText: {
        fontSize: SIZES.large,
        fontWeight: 'bold',
    },
    quantityText: {
        marginHorizontal: SIZES.medium,
        fontSize: SIZES.medium,
        fontWeight: 'bold',
    },
    button: {
        backgroundColor: COLORS.primary,
        padding: SIZES.medium,
        borderRadius: SIZES.small,
        alignItems: 'center',
    },
    buttonText: {
        color: COLORS.white,
        fontWeight: 'bold',
        fontSize: SIZES.medium,
    },
});

export default ProductDetailsScreen;
