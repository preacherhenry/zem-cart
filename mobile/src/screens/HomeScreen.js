import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, ActivityIndicator, TextInput, Alert } from 'react-native';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../firebaseConfig';
import { COLORS, SIZES } from '../constants/theme';

const HomeScreen = ({ navigation }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [categories, setCategories] = useState(['All']);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        filterProducts();
    }, [searchQuery, selectedCategory, products]);

    const loadData = async () => {
        setLoading(true);
        try {
            await Promise.all([
                fetchProducts(),
                fetchCategories()
            ]);
        } catch (error) {
            console.error("Error loading home data: ", error);
            Alert.alert("Error", "Failed to load products or sections. Please check your connection.");
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const q = query(collection(db, 'categories'), where('status', '==', 'active'));
            const querySnapshot = await getDocs(q);
            const sectionsData = querySnapshot.docs.map(doc => doc.data().name);
            setCategories(['All', ...sectionsData]);
        } catch (error) {
            console.error("Error fetching categories: ", error);
        }
    };

    const fetchProducts = async () => {
        try {
            const querySnapshot = await getDocs(collection(db, 'products'));
            const productsData = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setProducts(productsData);
            setFilteredProducts(productsData);
        } catch (error) {
            console.error("Error fetching products: ", error);
            throw error;
        }
    };

    const filterProducts = () => {
        let result = products;

        if (selectedCategory !== 'All') {
            result = result.filter(product => product.category === selectedCategory);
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
                keyExtractor={item => item}
                contentContainerStyle={styles.categoryList}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={[
                            styles.categoryChip,
                            selectedCategory === item && styles.selectedCategoryChip
                        ]}
                        onPress={() => setSelectedCategory(item)}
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
                source={{ uri: item.imageUrl || 'https://via.placeholder.com/150' }}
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
                numColumns={2}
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
        height: 150,
        resizeMode: 'cover',
    },
    details: {
        padding: SIZES.small,
    },
    name: {
        fontSize: SIZES.medium,
        fontWeight: 'bold',
        color: COLORS.black,
    },
    price: {
        fontSize: SIZES.medium,
        color: COLORS.secondary,
        marginTop: SIZES.base,
    },
});

export default HomeScreen;
