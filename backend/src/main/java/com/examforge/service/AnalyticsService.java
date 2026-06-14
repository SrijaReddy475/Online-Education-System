package com.examforge.service;

import com.examforge.entity.*;
import com.examforge.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    @Autowired private AnalyticsRepository analyticsRepository;
    @Autowired private ResultRepository resultRepository;
    @Autowired private ExamAttemptRepository attemptRepository;
    @Autowired private AnswerRepository answerRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private QuestionRepository questionRepository;

    public Map<String, Object> getStudentAnalytics(String email) {
        User student = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        List<Result> results = resultRepository.findByAttemptStudentId(student.getId());
        List<ExamAttempt> attempts = attemptRepository.findByStudentId(student.getId());

        Map<String, Object> analytics = new HashMap<>();
        analytics.put("totalExams", attempts.size());
        analytics.put("averageScore", results.stream().mapToDouble(r -> r.getPercentage() != null ? r.getPercentage() : 0).average().orElse(0));
        analytics.put("highestScore", results.stream().mapToDouble(r -> r.getPercentage() != null ? r.getPercentage() : 0).max().orElse(0));
        analytics.put("lowestScore", results.stream().mapToDouble(r -> r.getPercentage() != null ? r.getPercentage() : 0).min().orElse(0));

        // Score trend
        List<Map<String, Object>> scoreTrend = results.stream().map(r -> {
            Map<String, Object> point = new HashMap<>();
            point.put("examTitle", r.getAttempt().getExam().getTitle());
            point.put("score", r.getPercentage());
            point.put("grade", r.getGrade());
            point.put("date", r.getCreatedAt() != null ? r.getCreatedAt().toString() : "");
            return point;
        }).collect(Collectors.toList());
        analytics.put("scoreTrend", scoreTrend);

        // Recent results
        List<Map<String, Object>> recentResults = results.stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .limit(5)
                .map(r -> {
                    Map<String, Object> res = new HashMap<>();
                    res.put("id", r.getId());
                    res.put("examTitle", r.getAttempt().getExam().getTitle());
                    res.put("score", r.getTotalScore());
                    res.put("percentage", r.getPercentage());
                    res.put("grade", r.getGrade());
                    res.put("correct", r.getCorrectAnswers());
                    res.put("wrong", r.getWrongAnswers());
                    res.put("timeTaken", r.getTimeTaken());
                    res.put("date", r.getCreatedAt() != null ? r.getCreatedAt().toString() : "");
                    return res;
                }).collect(Collectors.toList());
        analytics.put("recentResults", recentResults);

        return analytics;
    }

    public Map<String, Object> getDetailedResult(Long resultId, String email) {
        User student = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        Result result = resultRepository.findById(resultId)
                .orElseThrow(() -> new RuntimeException("Result not found"));

        if (!result.getAttempt().getStudent().getId().equals(student.getId())) {
            throw new RuntimeException("Unauthorized access to result");
        }

        ExamAttempt attempt = result.getAttempt();
        List<Answer> answers = answerRepository.findByAttemptId(attempt.getId());

        Map<String, Object> details = new HashMap<>();
        details.put("examTitle", attempt.getExam().getTitle());
        details.put("totalScore", result.getTotalScore());
        details.put("percentage", result.getPercentage());
        details.put("grade", result.getGrade());
        details.put("correct", result.getCorrectAnswers());
        details.put("wrong", result.getWrongAnswers());
        details.put("unanswered", result.getUnanswered());
        details.put("timeTaken", result.getTimeTaken());

        Map<Long, Answer> answerMap = answers.stream()
                .collect(Collectors.toMap(ans -> ans.getQuestion().getId(), ans -> ans));

        List<Question> allQuestions = questionRepository.findByExamId(attempt.getExam().getId());

        List<Map<String, Object>> questionsList = new ArrayList<>();
        Map<String, int[]> topicStats = new HashMap<>(); // topic -> [total, correct]

        for (Question q : allQuestions) {
            Answer ans = answerMap.get(q.getId());
            Map<String, Object> qMap = new HashMap<>();
            qMap.put("text", q.getText());
            qMap.put("topic", q.getTopic() != null ? q.getTopic() : "General");
            qMap.put("difficulty", q.getDifficulty());
            qMap.put("marks", q.getMarks());
            qMap.put("explanation", q.getExplanation());
            qMap.put("isCorrect", ans != null ? ans.getIsCorrect() : null);

            if (q.getType() == Question.QuestionType.MCQ) {
                if (ans != null && ans.getSelectedOption() != null) {
                    qMap.put("userAnswer", ans.getSelectedOption().getText());
                } else {
                    qMap.put("userAnswer", "Not Answered");
                }

                // Add all options
                List<Map<String, Object>> optionsList = q.getOptions().stream().map(opt -> {
                    Map<String, Object> optMap = new HashMap<>();
                    optMap.put("text", opt.getText());
                    optMap.put("isCorrect", opt.getIsCorrect());
                    return optMap;
                }).collect(Collectors.toList());
                qMap.put("options", optionsList);

                // Find correct option for fallback if needed
                String correctText = q.getOptions().stream()
                        .filter(QuestionOption::getIsCorrect)
                        .map(QuestionOption::getText)
                        .findFirst()
                        .orElse("N/A");
                qMap.put("correctAnswer", correctText);
            } else {
                qMap.put("userAnswer", (ans != null && ans.getTextAnswer() != null) ? ans.getTextAnswer() : "Not Answered");
                qMap.put("correctAnswer", "Review required by instructor");
                qMap.put("options", new ArrayList<>()); // empty list for non-MCQ
            }

            questionsList.add(qMap);

            // Topic stats
            String topic = q.getTopic() != null && !q.getTopic().isBlank() ? q.getTopic() : "General";
            topicStats.putIfAbsent(topic, new int[]{0, 0});
            topicStats.get(topic)[0]++; // total
            if (ans != null && ans.getIsCorrect() != null && ans.getIsCorrect()) {
                topicStats.get(topic)[1]++; // correct
            }
        }

        details.put("questions", questionsList);

        List<Map<String, Object>> topicInsights = new ArrayList<>();
        for (Map.Entry<String, int[]> entry : topicStats.entrySet()) {
            Map<String, Object> insight = new HashMap<>();
            String topic = entry.getKey();
            int total = entry.getValue()[0];
            int correct = entry.getValue()[1];
            double accuracy = total > 0 ? ((double) correct / total) * 100 : 0;

            String status;
            if (accuracy >= 80) status = "Good";
            else if (accuracy >= 50) status = "Need to Improve";
            else status = "Work Hard";

            insight.put("topic", topic);
            insight.put("total", total);
            insight.put("correct", correct);
            insight.put("accuracy", accuracy);
            insight.put("status", status);

            topicInsights.add(insight);
        }

        details.put("topicInsights", topicInsights);

        return details;
    }

    public Map<String, Object> getAdminDashboard() {
        Map<String, Object> dashboard = new HashMap<>();
        dashboard.put("totalStudents", userRepository.countByRole(User.Role.STUDENT));
        dashboard.put("totalExams", attemptRepository.count());
        dashboard.put("totalAttempts", attemptRepository.count());

        List<Result> allResults = resultRepository.findAll();
        dashboard.put("averageScore", allResults.stream().mapToDouble(r -> r.getPercentage() != null ? r.getPercentage() : 0).average().orElse(0));

        List<Map<String, Object>> recentSubmissions = allResults.stream()
                .sorted((a, b) -> {
                    if (a.getCreatedAt() == null || b.getCreatedAt() == null) return 0;
                    return b.getCreatedAt().compareTo(a.getCreatedAt());
                })
                .limit(10)
                .map(r -> {
                    Map<String, Object> sub = new HashMap<>();
                    sub.put("studentName", r.getAttempt().getStudent().getName());
                    sub.put("studentEmail", r.getAttempt().getStudent().getEmail());
                    sub.put("examTitle", r.getAttempt().getExam().getTitle());
                    sub.put("score", r.getTotalScore());
                    sub.put("percentage", r.getPercentage());
                    sub.put("grade", r.getGrade());
                    sub.put("date", r.getCreatedAt() != null ? r.getCreatedAt().toString() : "");
                    return sub;
                }).collect(Collectors.toList());
        dashboard.put("recentSubmissions", recentSubmissions);

        return dashboard;
    }
}
