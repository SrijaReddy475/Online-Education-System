package com.examforge.controller;

import com.examforge.dto.ApiResponse;
import com.examforge.service.AnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    @Autowired
    private AnalyticsService analyticsService;

    @GetMapping("/student")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStudentAnalytics(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.getStudentAnalytics(auth.getName())));
    }

    @GetMapping("/student/result/{resultId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDetailedResult(
            @PathVariable Long resultId, Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.getDetailedResult(resultId, auth.getName())));
    }

    @GetMapping("/admin/dashboard")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAdminDashboard() {
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.getAdminDashboard()));
    }
}
