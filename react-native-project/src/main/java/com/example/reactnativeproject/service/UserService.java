package com.example.reactnativeproject.service;

import com.example.reactnativeproject.dto.req.ProfileUpdateRequest;
import com.example.reactnativeproject.dto.resp.UserResponse;
import com.example.reactnativeproject.entity.User;
import com.example.reactnativeproject.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;

    @Autowired
    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // --- API 1: Lấy thông tin tài khoản đang đăng nhập ---

    /**
     * Tìm User bằng username và ánh xạ sang UserResponse.
     * @param username tên người dùng lấy từ SecurityContext (JWT)
     * @return UserResponse
     */
    public UserResponse getProfile(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with username: " + username));

        return mapToUserResponse(user);
    }

    // --- API 2: Cập nhật thông tin cá nhân ---

    /**
     * Cập nhật tên và email của User
     * @param username tên người dùng
     * @param request dữ liệu cập nhật
     * @return UserResponse sau khi cập nhật
     */
    public UserResponse updateProfile(String username, ProfileUpdateRequest request) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with username: " + username));

        // 1. Cập nhật các trường
        user.setName(request.getName());
        user.setEmail(request.getEmail());

        // 2. Lưu vào DB
        User updatedUser = userRepository.save(user);

        // 3. Trả về DTO
        return mapToUserResponse(updatedUser);
    }

    // --- PRIVATE MAPPING METHOD ---

    private UserResponse mapToUserResponse(User user) {
        String roleName = user.getRole() != null ? user.getRole().getRoleName().toString() : "UNDEFINED";

        return new UserResponse(
                user.getUserId(),
                user.getUsername(),
                user.getName(),
                user.getEmail(),
                roleName
        );
    }
}