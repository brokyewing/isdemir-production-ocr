package com.isdemir.stok.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.isdemir.stok.dto.auth.AuthResponse;
import com.isdemir.stok.dto.auth.LoginRequest;
import com.isdemir.stok.dto.auth.RegisterRequest;
import com.isdemir.stok.service.AuthService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/register")
    public AuthResponse register(@RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/logout")
    public String logout() {
        return "Çıkış yapıldı";
    }
}