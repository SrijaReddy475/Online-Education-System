package com.examforge.controller;

import com.examforge.dto.ApiResponse;
import com.examforge.dto.ExamDTO;
import com.examforge.service.ExamService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/exams")
public class ExamController {

    @Autowired
    private ExamService examService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ExamDTO.ExamResponse>> createExam(
            @RequestBody ExamDTO.CreateExamRequest request, Authentication auth) {
        ExamDTO.ExamResponse response = examService.createExam(request, auth.getName());
        return ResponseEntity.ok(ApiResponse.ok("Exam created successfully", response));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ExamDTO.ExamResponse>>> getAllExams() {
        return ResponseEntity.ok(ApiResponse.ok(examService.getAllExams()));
    }

    /** Students get only the exams that match their section/semester/branch */
    @GetMapping("/my-exams")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<List<ExamDTO.ExamResponse>>> getStudentExams(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok(examService.getExamsForStudent(auth.getName())));
    }

    @GetMapping("/published")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ExamDTO.ExamResponse>>> getPublishedExams() {
        return ResponseEntity.ok(ApiResponse.ok(examService.getPublishedExams()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ExamDTO.ExamResponse>> getExam(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(examService.getExamById(id)));
    }

    @PutMapping("/{id}/publish")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ExamDTO.ExamResponse>> publishExam(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Exam published", examService.publishExam(id)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Object>> deleteExam(@PathVariable Long id) {
        examService.deleteExam(id);
        return ResponseEntity.ok(ApiResponse.ok("Exam deleted", null));
    }
}
