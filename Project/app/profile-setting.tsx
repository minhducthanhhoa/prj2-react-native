import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, TextInput, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';
import { ProfileUpdateData } from '../types'; 

interface InputGroupProps {
    label: string;
    value: string;
    onChangeText: (text: string) => void;
    placeholder: string;
    keyboardType?: 'default' | 'email-address' | 'numeric'; // Thêm các kiểu bạn sử dụng
    editable?: boolean;
}

export default function ProfileSettingScreen() {
    const { user, updateProfile, isLoading, token } = useAuth();
    
    // Trạng thái cục bộ để quản lý Form
    const [name, setName] = useState(user?.name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [isFetching, setIsFetching] = useState(false); // Trạng thái tải riêng cho màn hình này

    // Cập nhật state khi user Redux thay đổi
    useEffect(() => {
        if (user) {
            setName(user.name || '');
            setEmail(user.email || '');
        }
    }, [user]);

    const handleSave = async () => {
        if (!name || !email) {
            Alert.alert("Lỗi", "Tên và Email không được để trống.");
            return;
        }

        const data: ProfileUpdateData = { name, email };

        setIsFetching(true);
        const success = await updateProfile(data);
        setIsFetching(false);

        if (success) {
            Alert.alert("Thành công", "Thông tin cá nhân đã được cập nhật!");
            router.back(); // Quay lại màn hình trước
        } else {
            // Lỗi đã được xử lý trong useAuth.ts
            Alert.alert("Cập nhật thất bại", "Có lỗi xảy ra, vui lòng thử lại.");
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Feather name="chevron-left" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.title}>Cài đặt tài khoản</Text>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                
                {/* Khu vực Avatar (Fix cứng ảnh) */}
                <View style={styles.avatarContainer}>
                    <Image
                        source={require('https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSvS8xbonhardlGnempBec01sYcwo3pu47W3g&s')} 
                        style={styles.largeAvatar}
                    />
                    <TouchableOpacity style={styles.cameraIcon}>
                        <Feather name="camera" size={18} color="#fff" />
                    </TouchableOpacity>
                </View>

                {/* Form Cập nhật (Tham khảo ảnh 215951.png) */}
                <View style={styles.formContainer}>
                    <InputGroup label="Tên" value={name} onChangeText={setName} placeholder="Nhập tên" />
                    
                    <View style={styles.spacer} />

                    <InputGroup label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" placeholder="Nhập email" />
                    
                    {/* Bạn có thể thêm các trường khác như:
                    <InputGroup label="Gender" value="Female" editable={false} />
                    <InputGroup label="Phone" value="(+1) 23456789" />
                    */}

                </View>

                {/* Nút Save */}
                <TouchableOpacity 
                    style={[styles.saveButton, (isLoading || isFetching) && styles.disabledButton]} 
                    onPress={handleSave} 
                    disabled={isLoading || isFetching}
                >
                    {(isLoading || isFetching) ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.saveButtonText}>Lưu thay đổi</Text>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

// Component phụ cho Form Input
const InputGroup: React.FC<InputGroupProps> = ({ 
    label, 
    value, 
    onChangeText, 
    placeholder, 
    keyboardType = 'default', 
    editable = true 
}) => (
    <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>{label}</Text>
        <TextInput
            style={styles.inputField}
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            keyboardType={keyboardType}
            editable={editable}
            placeholderTextColor="#aaa"
        />
    </View>
);

// ------------------------------------------------------------------
// STYLES
// ------------------------------------------------------------------
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    backButton: {
        position: 'absolute',
        left: 20,
        padding: 5,
        zIndex: 1,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 30,
        paddingBottom: 50,
    },
    avatarContainer: {
        alignItems: 'center',
        marginBottom: 40,
    },
    largeAvatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#F7C6C5',
    },
    cameraIcon: {
        position: 'absolute',
        bottom: 0,
        right: '35%',
        backgroundColor: '#5C3E30',
        padding: 8,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: '#fff',
    },
    formContainer: {
        marginBottom: 30,
    },
    inputGroup: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        color: '#777',
        marginBottom: 5,
    },
    inputField: {
        borderBottomWidth: 1,
        borderBottomColor: '#ddd',
        fontSize: 16,
        paddingVertical: 8,
        color: '#333',
    },
    spacer: {
        height: 10,
    },
    saveButton: {
        backgroundColor: '#5C3E30',
        paddingVertical: 15,
        borderRadius: 10,
        alignItems: 'center',
    },
    disabledButton: {
        backgroundColor: '#a0a0a0',
    },
    saveButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});