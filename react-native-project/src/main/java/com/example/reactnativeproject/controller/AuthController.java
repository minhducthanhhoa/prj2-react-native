package com.example.reactnativeproject.controller;

import com.example.reactnativeproject.dto.req.LoginRequest;
import com.example.reactnativeproject.dto.req.ProfileUpdateRequest;
import com.example.reactnativeproject.dto.req.RegisterRequest;
import com.example.reactnativeproject.dto.resp.JwtResponse;
import com.example.reactnativeproject.dto.resp.MessageResponse;
import com.example.reactnativeproject.dto.resp.UserResponse;
import com.example.reactnativeproject.entity.User;
import com.example.reactnativeproject.service.AuthService;
import com.example.reactnativeproject.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import org.springframework.security.core.AuthenticationException; // Bắt các lỗi xác thực từ Spring Security

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    private final UserService userService;

    @Autowired
    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        try {
            User newUser = authService.register(request);
            return new ResponseEntity<>(
                    new MessageResponse("Đăng ký tài khoản thành công! Username: " + newUser.getUsername()),
                    HttpStatus.CREATED
            );
        } catch (AuthenticationException e) {
            return new ResponseEntity<>(new MessageResponse("Lỗi xác thực: " + e.getMessage()), HttpStatus.UNAUTHORIZED);
        } catch (Exception e) {
            return new ResponseEntity<>(new MessageResponse(e.getMessage()), HttpStatus.BAD_REQUEST);
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            JwtResponse jwtResponse = authService.login(request);
            return ResponseEntity.ok(jwtResponse);

        } catch (AuthenticationException e) {
            return new ResponseEntity<>(
                    new MessageResponse("Đăng nhập thất bại: Tên đăng nhập hoặc mật khẩu không đúng."),
                    HttpStatus.UNAUTHORIZED
            );
        } catch (Exception e) {
            return new ResponseEntity<>(new MessageResponse("Lỗi server: " + e.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    private String getCurrentUsername() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new IllegalStateException("Người dùng chưa được xác thực.");
        }
        return authentication.getName();
    }

    @GetMapping("/profile")
    public ResponseEntity<UserResponse> getProfile() {
        String username = getCurrentUsername();
        UserResponse profile = userService.getProfile(username);
        return ResponseEntity.ok(profile);
    }

    @PutMapping("/profile")
    public ResponseEntity<UserResponse> updateProfile(@Valid @RequestBody ProfileUpdateRequest request) {
        String username = getCurrentUsername();
        UserResponse updatedProfile = userService.updateProfile(username, request);
        return ResponseEntity.ok(updatedProfile);
    }
}
