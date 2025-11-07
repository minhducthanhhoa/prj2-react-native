import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, ActivityIndicator, Alert, Dimensions, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useLocalSearchParams, router } from 'expo-router';
import { Feather, SimpleLineIcons } from '@expo/vector-icons';
import { Product } from '../../types/index'; 
import { productApi } from '@/services/api/productApi';

const { height } = Dimensions.get('window');

interface DetailSectionProps {
    title: string;
    content?: string;
}

const DetailSection: React.FC<DetailSectionProps> = ({ title, content }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    
    const toggleExpand = () => {
        if (content) {
            setIsExpanded(!isExpanded);
        }
    };
    
    return (
        <View style={styles.sectionContainer}>
            <TouchableOpacity style={styles.sectionHeader} onPress={toggleExpand}>
                <Text style={styles.sectionTitle}>{title}</Text>
                {content && <Feather name={isExpanded ? 'chevron-up' : 'chevron-down'} size={20} color="#333" />}
            </TouchableOpacity>
            {isExpanded && content && (
                <Text style={styles.sectionContent}>{content}</Text>
            )}
            {title === 'Reviews' && (
                <View style={styles.reviewContent}>
                    <Text style={styles.reviewScore}>4.9 <Text style={{ fontSize: 14, fontWeight: 'normal' }}>(44 reviews)</Text></Text>
                </View>
            )}
        </View>
    );
};

export default function ProductDetailScreen() {
    const { id } = useLocalSearchParams();
    const productId = typeof id === 'string' ? parseInt(id) : undefined;
    
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (productId) {
            fetchProductDetails(productId);
        } else {
            setLoading(false);
            Alert.alert("Lỗi", "ID sản phẩm không hợp lệ.");
        }
    }, [productId]);

    const fetchProductDetails = async (pId: number) => {
        setLoading(true);
        try {
            const data = await productApi.getProductById(pId);
            setProduct(data);
        } catch (error) {
            console.error("Lỗi khi tải chi tiết sản phẩm:", error);
            Alert.alert("Lỗi", "Không thể tải chi tiết sản phẩm.");
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <View style={styles.center}><ActivityIndicator size="large" color="#5C3E30" /></View>;
    }

    if (!product) {
        return <View style={styles.center}><Text>Không tìm thấy sản phẩm.</Text></View>;
    }
    
    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <Stack.Screen options={{ headerShown: false }} />
            
            <ScrollView contentContainerStyle={styles.scrollContent}>
                
                <View style={styles.imageHeader}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Feather name="chevron-left" size={24} color="#333" />
                    </TouchableOpacity>
                    <Image 
                        source={{ uri: product.image_url }} 
                        style={styles.productImage} 
                    />
                    <TouchableOpacity style={styles.heartButton}>
                        <Feather name="heart" size={24} color="#E53935" />
                    </TouchableOpacity>
                </View>

                <View style={styles.detailsCard}>
                    <View style={styles.namePriceRow}>
                        <Text style={styles.productName}>{product.product_name}</Text>
                        <Text style={styles.productPrice}>$ {product.price.toFixed(2)}</Text>
                    </View>
                    
                    <View style={styles.ratingRow}>
                        {Array(4).fill(0).map((_, i) => <Feather key={i} name="star" size={16} color="#FFD700" />)}
                        <Feather name="star" size={16} color="#ccc" />
                        <Text style={styles.ratingText}>(44)</Text>
                    </View>

                    <View style={styles.optionsRow}>
                        <Text style={styles.optionTitle}>Color</Text>
                        <View style={styles.colorPalette}>
                            <View style={[styles.colorOption, { backgroundColor: '#F7C6C5' }]} />
                            <View style={[styles.colorOption, { backgroundColor: '#333' }]} />
                            <View style={[styles.colorOption, { backgroundColor: '#E53935', borderWidth: 2, borderColor: '#5C3E30' }]} />
                        </View>
                        <Text style={styles.optionTitle}>Size</Text>
                        <View style={styles.sizeOptions}>
                            <Text style={styles.sizeText}>S</Text>
                            <Text style={styles.sizeText}>M</Text>
                            <Text style={styles.sizeText}>L</Text>
                        </View>
                    </View>
                    
                    <DetailSection title="Description" content={product.description} />
                  
                    <DetailSection title="Reviews" />
                    
                </View>
                
            </ScrollView>
            
            <View style={styles.addToCartContainer}>
                <TouchableOpacity style={styles.addToCartButton}>
                    <SimpleLineIcons name="bag" size={20} color="#fff" style={{ marginRight: 10 }} />
                    <Text style={styles.addToCartText}>Add To Cart</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f8f8' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    scrollContent: { paddingBottom: 100 },
    imageHeader: { height: height * 0.55, backgroundColor: '#fbe9e7', position: 'relative', justifyContent: 'center', alignItems: 'center' },
    productImage: { width: '70%', height: '90%', resizeMode: 'contain', borderRadius: 10 },
    backButton: { position: 'absolute', top: 10, left: 20, padding: 10, zIndex: 10, backgroundColor: '#fff', borderRadius: 20 },
    heartButton: { position: 'absolute', top: 10, right: 20, padding: 10, zIndex: 10, backgroundColor: '#fff', borderRadius: 20 },
    detailsCard: { backgroundColor: '#fff', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 20, marginTop: -30, shadowColor: "#000", shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.1, shadowRadius: 5, elevation: 10 },
    namePriceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
    productName: { fontSize: 22, fontWeight: 'bold', color: '#333', maxWidth: '65%' },
    productPrice: { fontSize: 22, fontWeight: 'bold', color: '#5C3E30' },
    ratingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    ratingText: { marginLeft: 5, fontSize: 14, color: '#777' },
    optionsRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    optionTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginRight: 10 },
    colorPalette: { flexDirection: 'row', marginRight: 20 },
    colorOption: { width: 25, height: 25, borderRadius: 12.5, marginRight: 5 },
    sizeOptions: { flexDirection: 'row', borderWidth: 1, borderColor: '#ccc', borderRadius: 5 },
    sizeText: { paddingHorizontal: 12, paddingVertical: 5, fontSize: 14, color: '#333', borderLeftWidth: 1, borderLeftColor: '#ccc' },
    sectionContainer: { borderBottomWidth: 1, borderBottomColor: '#f0f0f0', paddingVertical: 15 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
    sectionContent: { marginTop: 10, fontSize: 15, color: '#555', lineHeight: 22 },
    reviewContent: { marginTop: 10 },
    reviewScore: { fontSize: 32, fontWeight: 'bold', color: '#333' },
    addToCartContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', padding: 20, borderTopWidth: 1, borderTopColor: '#f0f0f0', alignItems: 'center' },
    addToCartButton: { flexDirection: 'row', backgroundColor: '#5C3E30', paddingVertical: 15, paddingHorizontal: 50, borderRadius: 15, width: '90%', alignItems: 'center', justifyContent: 'center' },
    addToCartText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});