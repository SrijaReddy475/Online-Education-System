package com.examforge.controller;

import com.examforge.dto.AIGeneratorDTO;
import com.examforge.dto.ApiResponse;
import com.examforge.dto.ExamEngineDTO;
import com.examforge.service.AIService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AIController {

    @Autowired
    private AIService aiService;

    @PostMapping("/generate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<AIGeneratorDTO.GeneratedQuestion>>> generateQuestions(
            @RequestBody AIGeneratorDTO.GenerateRequest request) {
        List<AIGeneratorDTO.GeneratedQuestion> questions = aiService.generateQuestions(request);
        return ResponseEntity.ok(ApiResponse.ok("Questions generated", questions));
    }

    @PostMapping("/voice/ask")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<Map<String, String>>> askVoiceAssistant(@RequestBody Map<String, String> request) {
        String question = request.get("question");
        String responseText = aiService.askVoiceAssistant(question);
        return ResponseEntity.ok(ApiResponse.ok("Response generated", Map.of("response", responseText)));
    }

    @PostMapping("/voice/save-transcript")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> saveVoiceTranscript(
            @RequestBody ExamEngineDTO.VoiceTranscriptRequest request) {
        Map<String, Object> result = aiService.saveVoiceTranscript(
                request.getAttemptId(),
                request.getQuestionId(),
                request.getTranscript(),
                request.getConfidence()
        );
        return ResponseEntity.ok(ApiResponse.ok("Transcript saved", result));
    }
}
