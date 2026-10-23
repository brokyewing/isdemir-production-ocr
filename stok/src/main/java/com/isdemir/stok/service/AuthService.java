package com.isdemir.stok.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.isdemir.stok.dto.auth.AuthResponse;
import com.isdemir.stok.dto.auth.LoginRequest;
import com.isdemir.stok.dto.auth.RegisterRequest;
import com.isdemir.stok.entity.Role;
import com.isdemir.stok.entity.User;
import com.isdemir.stok.repository.UserRepository;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public AuthResponse register(RegisterRequest request) {

        if (userRepository.existsByUsername(request.getUsername())) {
            return AuthResponse.error("Bu kullanıcı adı zaten mevcut");
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            return AuthResponse.error("Bu email zaten mevcut");
        }

        User user = new User(
            request.getUsername(),
            passwordEncoder.encode(request.getPassword()),
            request.getEmail(),
            Role.USER
        );

        userRepository.save(user);
        return AuthResponse.success(user.getUsername(), user.getRole());
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
            .orElse(null);

        if (user == null) {
            return AuthResponse.error("Kullanıcı bulunamadı");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            return AuthResponse.error("Şifre yanlış");
        }

        return AuthResponse.success(user.getUsername(), user.getRole());
    }
}