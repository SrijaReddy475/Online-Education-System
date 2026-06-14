package com.examforge.controller;

import com.examforge.dto.ApiResponse;
import com.examforge.dto.QuestionDTO;
import com.examforge.service.QuestionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/questions")
public class QuestionController {

    @Autowired
    private QuestionService questionService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<QuestionDTO.QuestionResponse>> createQuestion(
            @RequestBody QuestionDTO.CreateQuestionRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Question created", questionService.createQuestion(request)));
    }

    @GetMapping("/exam/{examId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<QuestionDTO.QuestionResponse>>> getByExam(@PathVariable Long examId) {
        return ResponseEntity.ok(ApiResponse.ok(questionService.getQuestionsByExam(examId)));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<QuestionDTO.QuestionResponse>> getQuestion(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(questionService.getQuestionById(id)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Object>> deleteQuestion(@PathVariable Long id) {
        questionService.deleteQuestion(id);
        return ResponseEntity.ok(ApiResponse.ok("Question deleted", null));
    }
}
