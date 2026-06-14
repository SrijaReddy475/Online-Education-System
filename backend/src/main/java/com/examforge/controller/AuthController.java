package com.examforge.controller;

import com.examforge.dto.ApiResponse;
import com.examforge.dto.AuthRequest;
import com.examforge.entity.User;
import com.examforge.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<Void>> register(
            @Valid @RequestBody AuthRequest.RegisterRequest request) {
        String message = authService.register(request);
        return ResponseEntity.ok(new ApiResponse<>(true, message));
    }


    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthRequest.AuthResponse>> login(
            @Valid @RequestBody AuthRequest.LoginRequest request) {
        AuthRequest.AuthResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.ok("Login successful", response));
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getProfile(Authentication authentication) {
        User user = authService.getProfile(authentication.getName());
        Map<String, Object> profile = new HashMap<>();
        profile.put("id", user.getId());
        profile.put("name", user.getName());
        profile.put("email", user.getEmail());
        profile.put("role", user.getRole().name());
        profile.put("section", user.getSection());
        profile.put("semester", user.getSemester());
        profile.put("branch", user.getBranch());
        profile.put("createdAt", user.getCreatedAt() != null ? user.getCreatedAt().toString() : null);
        return ResponseEntity.ok(ApiResponse.ok(profile));
    }
}
