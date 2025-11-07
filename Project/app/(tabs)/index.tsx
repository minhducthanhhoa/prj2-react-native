import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, FlatList, Dimensions, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { ProductListDto } from '../../types/index'; 
import { productApi } from '@/services/api/productApi';

const { width } = Dimensions.get('window');
const PRODUCT_CARD_WIDTH = (width - 60) / 2; 

interface ProductCardProps {
    product: ProductListDto;
    onPress: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onPress }) => (
    <TouchableOpacity style={styles.card} onPress={onPress}>
        <Image 
            source={{ uri: product.image_url }} 
            style={styles.cardImage} 
        />
        <Text style={styles.cardName} numberOfLines={2}>{product.product_name}</Text>
        <Text style={styles.cardPrice}>$ {product.price.toFixed(2)}</Text>
    </TouchableOpacity>
);

export default function HomeScreen() {
    const [products, setProducts] = useState<ProductListDto[]>([]); 
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const data = await productApi.getAllProducts();
            setProducts(data);
        } catch (error) {
            console.error("Lỗi khi tải sản phẩm:", error);
            Alert.alert("Lỗi", "Không thể tải danh sách sản phẩm. Hãy kiểm tra kết nối và token.");
        } finally {
            setLoading(false);
        }
    };

    const handleProductPress = (id: number) => {
        router.push(`/products`); 
    };

    const renderProduct = ({ item }: { item: ProductListDto }) => (
        <ProductCard product={item} onPress={() => handleProductPress(item.product_id)} />
    );

    if (loading) {
        return <View style={styles.center}><ActivityIndicator size="large" color="#5C3E30" /></View>;
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                
                <View style={styles.header}>
                    <TouchableOpacity><Feather name="menu" size={24} color="#333" /></TouchableOpacity>
                    <Text style={styles.logoText}>Gemstore</Text>
                    <TouchableOpacity><Feather name="bell" size={24} color="#333" /></TouchableOpacity>
                </View>

                <Image 
                    source={require('../../assets/images/banner.jpg')} 
                    style={styles.banner}
                />
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Feature Products</Text>
                    <TouchableOpacity><Text style={styles.showAllText}>Show all</Text></TouchableOpacity>
                </View>

                <FlatList
                    data={products}
                    renderItem={renderProduct}
                    keyExtractor={item => item.product_id.toString()}
                    numColumns={2}
                    scrollEnabled={false} 
                    columnWrapperStyle={styles.columnWrapper}
                />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    scrollContent: { paddingHorizontal: 20, paddingBottom: 80 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15 },
    logoText: { fontSize: 20, fontWeight: 'bold', color: '#333' },
    banner: { width: '100%', height: 150, borderRadius: 15, resizeMode: 'cover', marginVertical: 10 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 10 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
    showAllText: { fontSize: 14, color: '#999' },
    columnWrapper: { justifyContent: 'space-between', marginBottom: 10 },
    card: { width: PRODUCT_CARD_WIDTH, backgroundColor: '#fff', borderRadius: 10, paddingBottom: 10, marginVertical: 5 },
    cardImage: { width: '100%', height: PRODUCT_CARD_WIDTH * 1.3, borderRadius: 10, marginBottom: 5, backgroundColor: '#eee' },
    cardName: { fontSize: 14, color: '#555', marginHorizontal: 5, minHeight: 35 },
    cardPrice: { fontSize: 16, fontWeight: 'bold', color: '#333', marginTop: 5, marginHorizontal: 5 },
});