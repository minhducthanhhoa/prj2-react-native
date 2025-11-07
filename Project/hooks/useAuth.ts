import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store'; 
import { logAllStorageKeys, storage } from '../utils/storage';
import { authApi } from '../services/api/auth';
import { setCredentials, logout, setLoading, setError } from '../store/slices/authSlice';
import { LoginRequest, ProfileUpdateData, RegisterRequest, User } from '../types';

export const useAuth = () => {
    const { isLoggedIn, user, token, isLoading } = useSelector((state: RootState) => state.auth);
    const dispatch = useDispatch();

    useEffect(() => {
    const loadUserFromStorage = async () => {
        const storedToken = await storage.getToken();
        const storedUser = await storage.getUser();
        try {
            if (storedToken && storedUser) {
                const parsedUser: User = JSON.parse(storedUser);
                dispatch(setCredentials({ user: parsedUser, token: storedToken }));
            }
        } catch (error) {
            console.error("Error during authentication hydration", error);
            await storage.clear();
            dispatch(logout());
        } finally {
            dispatch(setLoading(false)); // luôn tắt loading
        }
    };

    loadUserFromStorage();
}, [dispatch]); // ✅ chỉ chạy 1 lần


    // --- Các hàm register, login, signOut giữ nguyên ---

    const register = async (data: RegisterRequest) => {
        dispatch(setLoading(true));
        try {
            const res = await authApi.register(data);
            
            const newUser: User = { 
                id: res.id, 
                username: res.username, 
                name: res.name,
                email: res.email, 
                roles: res.roles 
            };
            
            dispatch(setLoading(false));
            return true;
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || "Đăng ký thất bại.";
            dispatch(setError(errorMessage));
            dispatch(setLoading(false));
            return false;
        }
    };

    const login = async (data: LoginRequest) => {
        dispatch(setLoading(true));
        try {
            const res = await authApi.login(data);
            
            const newUser: User = { 
                id: res.id, 
                username: res.username, 
                name: res.name,
                email: res.email, 
                roles: res.roles 
            };
            
            await storage.set(res.token, JSON.stringify(newUser));
            
            dispatch(setCredentials({ user: newUser, token: res.token }));
            return true;
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || "Tên đăng nhập hoặc mật khẩu không đúng.";
            dispatch(setError(errorMessage));
            dispatch(setLoading(false));
            return false;
        }
    };

    const signOut = async () => {
        await storage.clear(); 
        dispatch(logout()); 
    };

    const updateProfile = async (data: ProfileUpdateData) => {
        dispatch(setLoading(true));
        try {
            const res = await authApi.updateProfile(data);

            const updatedUser: User = { 
                id: res.id, 
                username: res.username, 
                name: res.name,
                email: res.email, 
                roles: [res.role] 
            };

            dispatch(setCredentials({ user: updatedUser, token: token! }));

            await storage.setUser(JSON.stringify(updatedUser)); 

            dispatch(setLoading(false));
            return true;
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || "Cập nhật thất bại.";
            dispatch(setError(errorMessage));
            dispatch(setLoading(false));
            return false;
        }
    };

    return {
        isLoggedIn,
        user,
        token,
        isLoading,
        login,
        register,
        signOut,
        updateProfile,
        error: useSelector((state: RootState) => state.auth.error),
    };


};