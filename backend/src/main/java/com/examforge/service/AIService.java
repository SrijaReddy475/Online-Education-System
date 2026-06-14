package com.examforge.service;

import com.examforge.dto.AIGeneratorDTO;
import com.examforge.entity.ExamAttempt;
import com.examforge.entity.Question;
import com.examforge.entity.VoiceResponse;
import com.examforge.repository.ExamAttemptRepository;
import com.examforge.repository.QuestionRepository;
import com.examforge.repository.VoiceResponseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class AIService {

    @Value("${app.openai.mock-mode:true}")
    private boolean mockMode;

    @Autowired
    private VoiceResponseRepository voiceResponseRepository;

    @Autowired
    private ExamAttemptRepository examAttemptRepository;

    @Autowired
    private QuestionRepository questionRepository;

    public List<AIGeneratorDTO.GeneratedQuestion> generateQuestions(AIGeneratorDTO.GenerateRequest request) {
        // Always use mock mode since no API key
        return generateMockQuestions(request);
    }

    public Map<String, Object> saveVoiceTranscript(Long attemptId, Long questionId, String transcript, Double confidence) {
        ExamAttempt attempt = examAttemptRepository.findById(attemptId)
                .orElseThrow(() -> new RuntimeException("Attempt not found"));
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new RuntimeException("Question not found"));

        VoiceResponse vr = new VoiceResponse();
        vr.setAttempt(attempt);
        vr.setQuestion(question);
        vr.setTranscript(transcript);
        vr.setConfidence(confidence);
        vr = voiceResponseRepository.save(vr);

        Map<String, Object> result = new HashMap<>();
        result.put("id", vr.getId());
        result.put("transcript", vr.getTranscript());
        result.put("confidence", vr.getConfidence());
        result.put("saved", true);
        return result;
    }

    public String askVoiceAssistant(String question) {
        if (question == null || question.trim().isEmpty()) {
            return "I didn't quite catch that. Could you please repeat your question?";
        }
        
        String lowerQ = question.toLowerCase();
        if (lowerQ.contains("time")) {
            return "Please keep an eye on the countdown timer. Make sure to pace yourself.";
        } else if (lowerQ.contains("submit") || lowerQ.contains("finish")) {
            return "When you are done, review your flagged questions, then click the Submit button to evaluate your exam.";
        } else if (lowerQ.contains("code") || lowerQ.contains("run")) {
            return "For coding questions, write your solution in the editor, click 'Run Code' to mock test it, and 'Save & Submit Code' when you are happy with the outputs.";
        } else if (lowerQ.contains("help")) {
            return "I am your ExamForge AI assistant. I can help you navigate the exam interface. What would you like to know?";
        }
        
        return "I am an AI assistant designed to help with the exam interface. However, I cannot give you the answers to your test questions!";
    }

    private List<AIGeneratorDTO.GeneratedQuestion> generateMockQuestions(AIGeneratorDTO.GenerateRequest request) {
        List<AIGeneratorDTO.GeneratedQuestion> questions = new ArrayList<>();
        int count = request.getCount() != null ? request.getCount() : 1;

        Map<String, List<Map<String, Object>>> questionBank = buildQuestionBank();

        for (int i = 0; i < count; i++) {
            AIGeneratorDTO.GeneratedQuestion q = new AIGeneratorDTO.GeneratedQuestion();
            q.setTopic(request.getTopic());
            q.setDifficulty(request.getDifficulty());
            q.setType(request.getType());

            if ("MCQ".equalsIgnoreCase(request.getType())) {
                generateMockMCQ(q, request.getTopic(), request.getDifficulty(), i);
            } else {
                generateMockCoding(q, request.getTopic(), request.getDifficulty(), i);
            }

            questions.add(q);
        }
        return questions;
    }

    private void generateMockMCQ(AIGeneratorDTO.GeneratedQuestion q, String topic, String difficulty, int index) {
        String[][] templates = {
            {"What is the primary purpose of %s in programming?", "Data manipulation", "Memory management", "Code organization", "Performance optimization"},
            {"Which of the following best describes %s?", "A design pattern", "A data structure", "An algorithm", "A programming paradigm"},
            {"In the context of %s, what is the time complexity of the most common operation?", "O(1)", "O(log n)", "O(n)", "O(n²)"},
            {"Which principle is most closely related to %s?", "Encapsulation", "Inheritance", "Polymorphism", "Abstraction"},
            {"What is the main advantage of using %s?", "Improved readability", "Better performance", "Code reusability", "Reduced memory usage"}
        };

        int templateIndex = index % templates.length;
        String[] template = templates[templateIndex];

        q.setText(String.format(template[0], topic != null ? topic : "this concept"));
        q.setExplanation("This question tests understanding of " + (topic != null ? topic : "core concepts") +
                " at the " + (difficulty != null ? difficulty.toLowerCase() : "medium") + " level.");

        List<AIGeneratorDTO.GeneratedOption> options = new ArrayList<>();
        Random rand = new Random(index);
        int correctIndex = rand.nextInt(4);

        for (int j = 0; j < 4; j++) {
            AIGeneratorDTO.GeneratedOption opt = new AIGeneratorDTO.GeneratedOption();
            opt.setText(template[j + 1]);
            opt.setIsCorrect(j == correctIndex);
            options.add(opt);
        }
        q.setOptions(options);
    }

    private void generateMockCoding(AIGeneratorDTO.GeneratedQuestion q, String topic, String difficulty, int index) {
        String[][] templates = {
            {"Write a function to solve the %s problem", "def solve(arr):\n    # Your code here\n    pass", "[{\"input\": \"[1,2,3]\", \"expectedOutput\": \"6\"}]"},
            {"Implement a %s algorithm", "def algorithm(data):\n    # Your code here\n    pass", "[{\"input\": \"[5,3,1,4,2]\", \"expectedOutput\": \"[1,2,3,4,5]\"}]"},
            {"Create a function that demonstrates %s", "def demonstrate(n):\n    # Your code here\n    pass", "[{\"input\": \"5\", \"expectedOutput\": \"120\"}]"}
        };

        int templateIndex = index % templates.length;
        q.setText(String.format(templates[templateIndex][0], topic != null ? topic : "given"));
        q.setExplanation("Implement the solution considering edge cases and optimal time complexity.");

        AIGeneratorDTO.GeneratedCoding coding = new AIGeneratorDTO.GeneratedCoding();
        coding.setStarterCode(templates[templateIndex][1]);
        coding.setLanguage("python");
        coding.setTestCases(templates[templateIndex][2]);
        q.setCodingDetail(coding);
    }

    private Map<String, List<Map<String, Object>>> buildQuestionBank() {
        return new HashMap<>();
    }
}
