import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, ActivityIndicator, TextInput, Alert } from 'react-native';
import { API_BASE_URL } from '../constants/config';
import { COLORS, SIZES } from '../constants/theme';

const HomeScreen = ({ navigation }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchWithTimeout = async (url, timeout = 10000) => {
        const controller = new AbortController();
        const id = setTimeout(() => controller.abort(), timeout);
        try {
            const response = await fetch(url, { signal: controller.signal });
            clearTimeout(id);
            return response;
        } catch (error) {
            clearTimeout(id);
            throw error;
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        filterProducts();
    }, [searchQuery, selectedCategory, products]);

    const loadData = async () => {
        setLoading(true);
        try {
            console.log("Fetching from:", `${API_BASE_URL}/products.php`);
            const [productsRes, categoriesRes] = await Promise.all([
                fetchWithTimeout(`${API_BASE_URL}/products.php`),
                fetchWithTimeout(`${API_BASE_URL}/categories.php`)
            ]);

            if (!productsRes.ok || !categoriesRes.ok) {
                throw new Error(`Server responded with status ${productsRes.status} or ${categoriesRes.status}`);
            }

            const productsData = await productsRes.json();
            const categoriesData = await categoriesRes.json();

            setProducts(Array.isArray(productsData) ? productsData : []);
            setFilteredProducts(Array.isArray(productsData) ? productsData : []);
            setCategories(Array.isArray(categoriesData) ? categoriesData.map(s => s.name) : []);
        } catch (error) {
            console.error("Error loading home data: ", error);
            const msg = error.name === 'AbortError' ? 'Server timed out. Check your IP and connection.' : error.message;
            Alert.alert("Connection Error", msg);
            Alert.alert("Error", "Failed to load products or categories. Please check your connection.");
        } finally {
            setLoading(false);
        }
    };

    const filterProducts = () => {
        let result = products;

        if (selectedCategory !== 'All') {
            result = result.filter(product => product.category_name === selectedCategory);
        }

        if (searchQuery) {
            result = result.filter(product =>
                product.name.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        setFilteredProducts(result);
    };

    const renderHeader = () => (
        <View style={styles.headerContainer}>
            <View style={styles.searchContainer}>
                <Image source={{ uri: 'https://img.icons8.com/ios-glyphs/30/000000/search--v1.png' }} style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search products..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
            </View>
            <FlatList
                horizontal
                data={categories}
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item, index) => `category-${index}-${item}`}
                contentContainerStyle={styles.categoryList}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={[
                            styles.categoryChip,
                            selectedCategory === item && styles.selectedCategoryChip
                        ]}
                        onPress={() => setSelectedCategory(selectedCategory === item ? 'All' : item)}
                    >
                        <Text style={[
                            styles.categoryText,
                            selectedCategory === item && styles.selectedCategoryText
                        ]}>{item}</Text>
                    </TouchableOpacity>
                )}
            />
        </View>
    );

    const renderProductItem = ({ item }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('ProductDetails', { product: item })}
        >
            <Image
                source={{ uri: item.image_url || 'https://via.placeholder.com/150' }}
                style={styles.image}
            />
            <View style={styles.details}>
                <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.price}>K{item.price}</Text>
            </View>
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
                data={filteredProducts}
                renderItem={renderProductItem}
                keyExtractor={item => item.id}
                numColumns={4}
                ListHeaderComponent={renderHeader}
                contentContainerStyle={styles.list}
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
    headerContainer: {
        padding: SIZES.medium,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: SIZES.small,
        paddingHorizontal: SIZES.small,
        marginBottom: SIZES.medium,
        elevation: 2,
    },
    searchIcon: {
        width: 20,
        height: 20,
        marginRight: SIZES.small,
        tintColor: COLORS.darkGray,
    },
    searchInput: {
        flex: 1,
        height: 40,
    },
    categoryList: {
        paddingBottom: SIZES.small,
    },
    categoryChip: {
        backgroundColor: COLORS.white,
        paddingHorizontal: SIZES.medium,
        paddingVertical: SIZES.small,
        borderRadius: SIZES.large,
        marginRight: SIZES.small,
        borderWidth: 1,
        borderColor: COLORS.lightGray,
    },
    selectedCategoryChip: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    categoryText: {
        color: COLORS.darkGray,
        fontWeight: 'bold',
    },
    selectedCategoryText: {
        color: COLORS.white,
    },
    list: {
        padding: SIZES.small,
    },
    card: {
        flex: 1,
        backgroundColor: COLORS.white,
        margin: SIZES.small,
        borderRadius: SIZES.small,
        overflow: 'hidden',
        elevation: 3,
    },
    image: {
        width: '100%',
        height: 80,
        resizeMode: 'cover',
    },
    details: {
        padding: 4,
    },
    name: {
        fontSize: 10,
        fontWeight: 'bold',
        color: COLORS.black,
    },
    price: {
        fontSize: 10,
        color: COLORS.secondary,
        marginTop: 1,
    },
});

export default HomeScreen;
