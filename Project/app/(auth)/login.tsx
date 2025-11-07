import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useAuth } from '../../hooks/useAuth';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { FontAwesome5, AntDesign } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import { LoginRequest } from '../../types';

const { width } = Dimensions.get('window');

const LoginScreen = () => {
  const router = useRouter();
  const { login, isLoading, error } = useAuth();

  const [formData, setFormData] = useState<LoginRequest>({
    username: '',
    password: '',
  });

  const [errors, setErrors] = useState({
    username: '',
    password: '',
  });

  const validateField = (name: keyof LoginRequest, value: string) => {
    let errorMsg = '';

    if (name === 'username') {
      if (!value.trim()) errorMsg = 'Email hoặc tên đăng nhập không được để trống';
      else if (!/^[\w.%+-]+@[\w.-]+\.[a-zA-Z]{2,}$/.test(value))
        errorMsg = 'Email không hợp lệ';
    }

    if (name === 'password') {
      if (!value) errorMsg = 'Mật khẩu không được để trống';
      else if (value.length < 6) errorMsg = 'Mật khẩu phải ≥ 6 ký tự';
    }

    setErrors((prev) => ({ ...prev, [name]: errorMsg }));
    return errorMsg === '';
  };

  const handleLogin = async () => {
    const isUsernameValid = validateField('username', formData.username);
    const isPasswordValid = validateField('password', formData.password);

    if (!isUsernameValid || !isPasswordValid) {
      Alert.alert('Lỗi', 'Vui lòng kiểm tra lại thông tin đăng nhập.');
      return;
    }

    const success = await login(formData);

    if (success) {
      router.replace("/(tabs)");
    } else if (error) {
      Alert.alert('Đăng nhập thất bại', error || 'Đã xảy ra lỗi không xác định.');
    }
  };

  const handleChange = (name: keyof LoginRequest, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    validateField(name, value);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Log into your account</Text>

      <View style={styles.formContainer}>
        <Input
          placeholder="Email address"
          onChangeText={(text) => handleChange('username', text)}
          value={formData.username}
          keyboardType="email-address"
        />
        {errors.username ? <Text style={styles.errorText}>{errors.username}</Text> : null}

        <Input
          placeholder="Password"
          onChangeText={(text) => handleChange('password', text)}
          value={formData.password}
          secureTextEntry
        />
        {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}
      </View>

      <View style={styles.forgotPasswordContainer}>
        <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
      </View>

      <Button
        title="LOG IN"
        onPress={handleLogin}
        isLoading={isLoading}
        style={styles.mainButton}
      />

      <Text style={styles.orText}>or log in with</Text>

      <View style={styles.socialButtons}>
        <TouchableOpacity style={styles.socialIcon}>
          <FontAwesome5 name="apple" size={24} color="black" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.socialIcon}>
          <AntDesign name="google" size={24} color="black" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.socialIcon}>
          <FontAwesome5 name="facebook-f" size={24} color="black" />
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Don't have an account?</Text>
        <Link href="/(auth)/signUp" style={styles.linkText}>
          Sign Up
        </Link>
      </View>
    </ScrollView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#fff',
    paddingHorizontal: width * 0.08,
    paddingTop: 120,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 40,
    color: '#333',
  },
  formContainer: {
    marginBottom: 10,
    gap: 15,
  },
  forgotPasswordContainer: {
    alignItems: 'flex-end',
    marginBottom: 30,
  },
  forgotPasswordText: {
    color: '#999',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  mainButton: {
    backgroundColor: '#5C3E30',
    paddingVertical: 18,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
  },
  orText: {
    textAlign: 'center',
    marginVertical: 25,
    color: '#999',
  },
  socialButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginBottom: 40,
  },
  socialIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 5,
    position: 'absolute',
    bottom: 50,
    width: width * 0.84,
    alignSelf: 'center',
  },
  footerText: {
    color: '#333',
  },
  linkText: {
    color: '#5C3E30',
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
  errorText: {
    color: 'red',
    fontSize: 13,
    marginTop: -8,
    marginBottom: 10,
  },
});
