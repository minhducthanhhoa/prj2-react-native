import { Stack, router } from 'expo-router'; 
import { useAuth } from '../hooks/useAuth';
import { Provider } from 'react-redux';
import { store } from '../store'; 
import React, { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';

const LoadingScreen = () => {
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
            <ActivityIndicator size="large" color="#5C3E30" />
        </View>
    );
};

function RootLayoutNavigator() {
    const { isLoggedIn, isLoading } = useAuth(); 

    useEffect(() => {
        if (isLoading) return; 

        if (isLoggedIn) {
            const targetPath = '/(tabs)'; 
            console.log(`Redirecting (Logged In): -> ${targetPath}`);

            setTimeout(() => {
                router.replace(targetPath);
            }, 0);
        } else {
            const targetPath = '/(auth)/signUp'; 
            console.log(`Redirecting (Logged Out): -> ${targetPath}`);

            setTimeout(() => {
                router.replace(targetPath);
            }, 0);
        }
        
    }, [isLoading, isLoggedIn]); 

    if (isLoading) {
        return <LoadingScreen />; 
    }

    return (
        <Stack>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        </Stack>
    );
}

export default function RootLayout() {
    return (
        <Provider store={store}>
            <RootLayoutNavigator />
        </Provider>
    );
}