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
import { RegisterRequest } from '../../types';

const { width } = Dimensions.get('window');

const SignUpScreen = () => {
  const router = useRouter();
  const { register, isLoading, error } = useAuth();

  const [formData, setFormData] = useState<RegisterRequest>({
    username: '',
    email: '',
    password: '',
    name: '',
    gender: 'MALE',
  } as RegisterRequest);

  const [confirmPassword, setConfirmPassword] = useState('');

  const [errors, setErrors] = useState({
    firstName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const validateField = (name: string, value: string) => {
    let errorMsg = '';

    switch (name) {
      case 'name':
        if (!value.trim()) errorMsg = 'Tên không được để trống';
        else if (value.length < 2) errorMsg = 'Tên phải có ít nhất 2 ký tự';
        break;

      case 'email':
        if (!value.trim()) errorMsg = 'Email không được để trống';
        else if (!/^[\w.%+-]+@[\w.-]+\.[a-zA-Z]{2,}$/.test(value))
          errorMsg = 'Email không hợp lệ';
        break;

      case 'password':
        if (!value) errorMsg = 'Mật khẩu không được để trống';
        else if (value.length < 6) errorMsg = 'Mật khẩu phải ≥ 6 ký tự';
        break;

      case 'confirmPassword':
        if (!value) errorMsg = 'Vui lòng nhập lại mật khẩu';
        else if (value !== formData.password)
          errorMsg = 'Mật khẩu xác nhận không khớp';
        break;
    }

    setErrors((prev) => ({ ...prev, [name]: errorMsg }));
    return errorMsg === '';
  };

  const handleChange = (
    name: keyof RegisterRequest | 'confirmPassword',
    value: string
  ) => {
    if (name === 'confirmPassword') {
      setConfirmPassword(value);
      validateField(name, value);
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
        ...(name === 'email' && { username: value }),
      }));
      validateField(name, value);
    }
  };

  const handleSignUp = async () => {
    const isFirstNameValid = validateField('name', formData.name);
    const isEmailValid = validateField('email', formData.email);
    const isPasswordValid = validateField('password', formData.password);
    const isConfirmValid = validateField('confirmPassword', confirmPassword);

    if (!isFirstNameValid || !isEmailValid || !isPasswordValid || !isConfirmValid) {
      Alert.alert('Lỗi', 'Vui lòng kiểm tra lại thông tin.');
      return;
    }

    const success = await register(formData);

    if (success) {
      Alert.alert('Thành công', 'Đăng ký thành công! Vui lòng đăng nhập.');
      router.replace('/(auth)/login');
    } else if (error) {
      Alert.alert('Đăng ký thất bại', error);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Create your account</Text>

      <View style={styles.formContainer}>
        <Input
          placeholder="Enter your name"
          onChangeText={(text) => handleChange('name', text)}
          value={formData.name}
          keyboardType="default"
        />
        {errors.firstName ? <Text style={styles.errorText}>{errors.firstName}</Text> : null}

        <Input
          placeholder="Email address"
          onChangeText={(text) => handleChange('email', text)}
          value={formData.email}
          keyboardType="email-address"
        />
        {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}

        <Input
          placeholder="Password"
          onChangeText={(text) => handleChange('password', text)}
          value={formData.password}
          secureTextEntry
        />
        {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}

        <Input
          placeholder="Confirm password"
          onChangeText={(text) => handleChange('confirmPassword', text)}
          value={confirmPassword}
          secureTextEntry
        />
        {errors.confirmPassword ? (
          <Text style={styles.errorText}>{errors.confirmPassword}</Text>
        ) : null}
      </View>

      <Button
        title="SIGN UP"
        onPress={handleSignUp}
        isLoading={isLoading}
        style={styles.mainButton}
      />

      <Text style={styles.orText}>or sign up with</Text>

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
        <Text style={styles.footerText}>Already have account?</Text>
        <Link href="/(auth)/login" style={styles.linkText}>
          Log In
        </Link>
      </View>
    </ScrollView>
  );
};

export default SignUpScreen;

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
    marginBottom: 30,
    gap: 10,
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
