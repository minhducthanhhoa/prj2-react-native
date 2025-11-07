package com.example.reactnativeproject.service;

import com.example.reactnativeproject.dto.req.LoginRequest;
import com.example.reactnativeproject.dto.req.RegisterRequest;
import com.example.reactnativeproject.dto.resp.JwtResponse;
import com.example.reactnativeproject.entity.Role;
import com.example.reactnativeproject.entity.User;
import com.example.reactnativeproject.exception.CustomException;
import com.example.reactnativeproject.repository.RoleRepository;
import com.example.reactnativeproject.repository.UserRepository;
import com.example.reactnativeproject.security.jwt.JWTProvider;
import com.example.reactnativeproject.security.principal.UserPrinciple;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;
    @Autowired
    private RoleRepository roleRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;
    @Autowired
    private JWTProvider jwtProvider;
    @Autowired
    private AuthenticationManager authenticationManager;

    public User register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new CustomException("Tên người dùng đã tồn tại");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new CustomException("Email đã được sử dụng");
        }

        Optional<Role> userRoleOpt = roleRepository.findByRoleName(Role.RoleName.USER);
        if (userRoleOpt.isEmpty()) {
            throw new CustomException("Lỗi hệ thống: Vai trò 'USER' không tồn tại.");
        }

        User user = User.builder()
                .username(request.getUsername())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .email(request.getEmail())
                .name(request.getName())
                .gender(User.Gender.valueOf(request.getGender()))
                .role(userRoleOpt.get())

                .build();

        return userRepository.save(user);
    }

    public JwtResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword()));

        UserPrinciple userPrinciple = (UserPrinciple) authentication.getPrincipal();

        String jwt = jwtProvider.generateToken(userPrinciple.getUsername());

        List<String> roles = userPrinciple.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());

        return JwtResponse.builder()
                .token(jwt)
                .id(userPrinciple.getUserId())
                .username(userPrinciple.getUsername())
                .email(userPrinciple.getEmail())
                .roles(roles)
                .build();
    }
}
