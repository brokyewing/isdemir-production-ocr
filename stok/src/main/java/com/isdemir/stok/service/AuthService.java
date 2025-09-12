package com.isdemir.stok.service;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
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

    public AuthResponse register(RegisterRequest request) {

        if (userRepository.existsByUsername(request.getUsername())) {
            return AuthResponse.error("Bu kullanıcı adı zaten mevcut");
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            return AuthResponse.error("Bu email zaten mevcut");
        }
        

        User user = new User(
            request.getUsername(),
            request.getPassword(),
            request.getEmail(),
            Role.USER
        );
        
        userRepository.save(user);
        return AuthResponse.success(user.getUsername(), user.getRole());
    }
    

    public AuthResponse login(LoginRequest request) {
        Optional<User> userOpt = userRepository.findByUsername(request.getUsername());
        
        if (userOpt.isEmpty()) {
            return AuthResponse.error("Kullanıcı bulunamadı");
        }
        
        User user = userOpt.get();
        

        if (!user.getPassword().equals(request.getPassword())) {
            return AuthResponse.error("Şifre yanlış");
        }
        
        return AuthResponse.success(user.getUsername(), user.getRole());
    }
}
