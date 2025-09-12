package com.isdemir.stok.dto.auth;

import com.isdemir.stok.entity.Role;

public class AuthResponse {
    
    private String username;
    private Role role;
    private String message;
    private boolean success;
    
    // Constructors
    public AuthResponse() {}
    
    public AuthResponse(String username, Role role, String message, boolean success) {
        this.username = username;
        this.role = role;
        this.message = message;
        this.success = success;
    }
    
    // Success response
    public static AuthResponse success(String username, Role role) {
        return new AuthResponse(username, role, "Giriş başarılı", true);
    }
    
    // Error response
    public static AuthResponse error(String message) {
        return new AuthResponse(null, null, message, false);
    }
    
    // Getters and Setters
    public String getUsername() {
        return username;
    }
    
    public void setUsername(String username) {
        this.username = username;
    }
    
    public Role getRole() {
        return role;
    }
    
    public void setRole(Role role) {
        this.role = role;
    }
    
    public String getMessage() {
        return message;
    }
    
    public void setMessage(String message) {
        this.message = message;
    }
    
    public boolean isSuccess() {
        return success;
    }
    
    public void setSuccess(boolean success) {
        this.success = success;
    }
}
