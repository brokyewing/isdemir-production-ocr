package com.isdemir.stok.dto.auth;

import com.isdemir.stok.entity.Role;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthResponse {

    private String username;
    private Role role;
    private String message;
    private boolean success;

    // Success response
    public static AuthResponse success(String username, Role role) {
        return AuthResponse.builder()
            .username(username)
            .role(role)
            .message("Giriş başarılı")
            .success(true)
            .build();
    }

    // Error response
    public static AuthResponse error(String message) {
        return AuthResponse.builder()
            .message(message)
            .success(false)
            .build();
    }
}