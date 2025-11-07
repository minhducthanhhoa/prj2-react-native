import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../hooks/useAuth';
import { Feather, SimpleLineIcons } from '@expo/vector-icons';
import { router } from 'expo-router';

interface MenuItemProps {
    icon: keyof typeof SimpleLineIcons.glyphMap | keyof typeof Feather.glyphMap | 'logout'; 
    name: string;
    onPress: () => void;
    isLogout?: boolean;
}

// Dữ liệu menu giả lập
const menuItems = [
    { id: 1, icon: 'location-pin', name: 'Địa chỉ', onPress: () => {} },
    { id: 2, icon: 'credit-card', name: 'Phương thức thanh toán', onPress: () => {} },
    { id: 3, icon: 'badge', name: 'Phiếu giảm giá', onPress: () => {} },
    { id: 4, icon: 'heart', name: 'Danh sách yêu thích', onPress: () => {} },
    { id: 5, icon: 'star', name: 'Đánh giá ứng dụng', onPress: () => {} },
] as const;

export default function AccountScreen() {
    const { user, signOut } = useAuth();
    
    // Hàm chuyển hướng đến màn hình cài đặt Profile
    const goToProfileSettings = () => {
        router.push('/profile-setting'); // Giả sử màn hình setting là /profile-setting.tsx
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                
                {/* 1. Header & Thông tin cơ bản (Tham khảo ảnh 215930.png) */}
                <View style={styles.header}>
                    <View style={styles.avatarSection}>
                        {/* Avatar được fix cứng theo yêu cầu */}
                        <Image
                            source={require('../../assets/images/default-avatar.png')} // ⚠️ THAY THẾ BẰNG ĐƯỜNG DẪN ẢNH THẬT
                            style={styles.avatar}
                        />
                        <View style={styles.userInfo}>
                            <Text style={styles.nameText}>{user?.name || 'Tên người dùng'}</Text>
                            <Text style={styles.emailText}>{user?.email || user?.username}</Text>
                        </View>
                    </View>
                    <TouchableOpacity onPress={goToProfileSettings} style={styles.settingsIcon}>
                        <Feather name="settings" size={24} color="#333" />
                    </TouchableOpacity>
                </View>

                {/* 2. Menu chính */}
                <View style={styles.menuContainer}>
                    {menuItems.map(item => (
                        <MenuItem 
                            key={item.id} 
                            icon={item.icon} 
                            name={item.name} 
                            onPress={item.onPress} 
                        />
                    ))}
                    
                    {/* Mục Log out */}
                    <MenuItem 
                        icon="logout" 
                        name="Đăng xuất" 
                        onPress={signOut} 
                        isLogout={true}
                    />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

// Component phụ cho Menu Item
const MenuItem: React.FC<MenuItemProps> = ({ icon, name, onPress, isLogout = false }) => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
        <View style={styles.menuItemContent}>
            <SimpleLineIcons 
                name={icon as keyof typeof SimpleLineIcons.glyphMap} 
                color={isLogout ? '#E53935' : '#5C3E30'} 
            />
            <Text style={[styles.menuItemText, isLogout && { color: '#E53935', fontWeight: 'bold' }]}>
                {name}
            </Text>
        </View>
        {!isLogout && <Feather name="chevron-right" size={20} color="#ccc" />}
    </TouchableOpacity>
);


// ------------------------------------------------------------------
// STYLES
// ------------------------------------------------------------------
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f8f8',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 10,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 20,
        backgroundColor: '#fff',
        borderRadius: 15,
        marginBottom: 20,
        paddingHorizontal: 15,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3.84,
        elevation: 5,
    },
    avatarSection: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        marginRight: 15,
        backgroundColor: '#F7C6C5', // Màu nền fix cứng ảnh
        borderWidth: 2,
        borderColor: '#5C3E30',
    },
    userInfo: {
        justifyContent: 'center',
    },
    nameText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    emailText: {
        fontSize: 14,
        color: '#666',
    },
    settingsIcon: {
        padding: 5,
    },
    menuContainer: {
        backgroundColor: '#fff',
        borderRadius: 15,
        paddingHorizontal: 5,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3.84,
        elevation: 5,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 18,
        paddingHorizontal: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    menuItemContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    menuItemText: {
        fontSize: 16,
        marginLeft: 15,
        color: '#333',
    },
});