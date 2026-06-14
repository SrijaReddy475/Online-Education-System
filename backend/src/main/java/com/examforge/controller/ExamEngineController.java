package com.examforge.controller;

import com.examforge.dto.ApiResponse;
import com.examforge.dto.ExamEngineDTO;
import com.examforge.service.ExamEngineService;
import com.examforge.service.CodingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/engine")
public class ExamEngineController {

    @Autowired
    private ExamEngineService examEngineService;

    @Autowired
    private CodingService codingService;

    @PostMapping("/start")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> startExam(
            @RequestBody ExamEngineDTO.StartExamRequest request, Authentication auth) {
        Map<String, Object> session = examEngineService.startExam(request.getExamId(), auth.getName());
        return ResponseEntity.ok(ApiResponse.ok("Exam started", session));
    }

    @PostMapping("/answer")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> submitAnswer(
            @RequestBody ExamEngineDTO.SubmitAnswerRequest request) {
        Map<String, Object> result = examEngineService.submitAnswer(request);
        return ResponseEntity.ok(ApiResponse.ok("Answer saved", result));
    }

    @PostMapping("/submit")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> submitExam(
            @RequestBody ExamEngineDTO.SubmitExamRequest request) {
        boolean autoSubmit = request.getIsAutoSubmit() != null ? request.getIsAutoSubmit() : false;
        Map<String, Object> result = examEngineService.submitExam(request.getAttemptId(), autoSubmit);
        return ResponseEntity.ok(ApiResponse.ok("Exam submitted", result));
    }

    @PostMapping("/code/run")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> runCode(
            @RequestBody ExamEngineDTO.CodeSubmitRequest request) {
        Map<String, Object> result = codingService.runCode(request);
        return ResponseEntity.ok(ApiResponse.ok("Code executed", result));
    }

    @PostMapping("/code/submit")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> submitCode(
            @RequestBody ExamEngineDTO.CodeSubmitRequest request) {
        Map<String, Object> result = codingService.submitCode(request);
        return ResponseEntity.ok(ApiResponse.ok("Code submitted", result));
    }

    @PostMapping("/anticheat")
    @PreAuthorize("hasAnyRole('ADMIN','STUDENT')")
    public ResponseEntity<ApiResponse<Object>> reportAntiCheat(
            @RequestBody ExamEngineDTO.AntiCheatReport report) {
        examEngineService.reportAntiCheat(report);
        return ResponseEntity.ok(ApiResponse.ok("Report received", null));
    }
}

