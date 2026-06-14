package com.examforge.service;

import com.examforge.dto.ExamEngineDTO;
import com.examforge.entity.*;
import com.examforge.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class CodingService {

    @Value("${app.judge0.mock-mode:true}")
    private boolean mockMode;

    @Autowired
    private CodingSubmissionRepository submissionRepository;

    @Autowired
    private ExamAttemptRepository attemptRepository;

    @Autowired
    private QuestionRepository questionRepository;

    public Map<String, Object> runCode(ExamEngineDTO.CodeSubmitRequest request) {
        // Mock mode: simulate code execution
        return mockExecuteCode(request.getCode(), request.getLanguage());
    }

    public Map<String, Object> submitCode(ExamEngineDTO.CodeSubmitRequest request) {
        ExamAttempt attempt = attemptRepository.findById(request.getAttemptId())
                .orElseThrow(() -> new RuntimeException("Attempt not found"));

        Question question = questionRepository.findById(request.getQuestionId())
                .orElseThrow(() -> new RuntimeException("Question not found"));

        Map<String, Object> execResult = mockExecuteCode(request.getCode(), request.getLanguage());

        CodingSubmission submission = new CodingSubmission();
        submission.setAttempt(attempt);
        submission.setQuestion(question);
        submission.setCode(request.getCode());
        submission.setLanguage(request.getLanguage());
        submission.setOutput((String) execResult.get("stdout"));
        submission.setErrorOutput((String) execResult.get("stderr"));
        submission.setStatus(CodingSubmission.SubmissionStatus.valueOf((String) execResult.get("status")));
        submission.setExecutionTime((Double) execResult.get("time"));
        submission.setMemoryUsed((Integer) execResult.get("memory"));
        submission.setTestCasesPassed((Integer) execResult.get("testCasesPassed"));
        submission.setTotalTestCases((Integer) execResult.get("totalTestCases"));

        submissionRepository.save(submission);

        execResult.put("submissionId", submission.getId());
        return execResult;
    }

    private Map<String, Object> mockExecuteCode(String code, String language) {
        Map<String, Object> result = new HashMap<>();

        if (code == null || code.trim().isEmpty()) {
            result.put("stdout", "");
            result.put("stderr", "Error: No code provided");
            result.put("status", "COMPILATION_ERROR");
            result.put("time", 0.0);
            result.put("memory", 0);
            result.put("testCasesPassed", 0);
            result.put("totalTestCases", 3);
            return result;
        }

        // Simulate successful execution
        result.put("stdout", "Test case 1: Passed\nTest case 2: Passed\nTest case 3: Passed\n\n[Executed at: " + java.time.LocalTime.now().toString().substring(0, 8) + "]");
        result.put("stderr", "");
        result.put("status", "ACCEPTED");
        result.put("time", 0.045);
        result.put("memory", 9216);
        result.put("testCasesPassed", 3);
        result.put("totalTestCases", 3);
        return result;
    }
}
