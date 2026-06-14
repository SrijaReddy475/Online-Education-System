package com.examforge.service;

import com.examforge.dto.ExamEngineDTO;
import com.examforge.dto.QuestionDTO;
import com.examforge.entity.*;
import com.examforge.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ExamEngineService {

    @Autowired private ExamRepository examRepository;
    @Autowired private ExamAttemptRepository attemptRepository;
    @Autowired private QuestionRepository questionRepository;
    @Autowired private QuestionOptionRepository optionRepository;
    @Autowired private AnswerRepository answerRepository;
    @Autowired private AdaptiveLogRepository adaptiveLogRepository;
    @Autowired private ResultRepository resultRepository;
    @Autowired private AnalyticsRepository analyticsRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private QuestionService questionService;

    @Transactional
    public Map<String, Object> startExam(Long examId, String studentEmail) {
        User student = userRepository.findByEmail(studentEmail)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new RuntimeException("Exam not found"));

        // Check if already has in-progress attempt
        Optional<ExamAttempt> existing = attemptRepository
                .findByExamIdAndStudentIdAndStatus(examId, student.getId(), ExamAttempt.AttemptStatus.IN_PROGRESS);
        if (existing.isPresent()) {
            return buildExamSession(existing.get(), exam);
        }

        // 🛑 Prevent multiple attempts: Check if a completed attempt exists
        boolean hasCompletedAttempt = attemptRepository.existsByExamIdAndStudentIdAndStatusIn(
                examId, student.getId(), 
                Arrays.asList(
                    ExamAttempt.AttemptStatus.SUBMITTED,
                    ExamAttempt.AttemptStatus.AUTO_SUBMITTED,
                    ExamAttempt.AttemptStatus.TIMED_OUT,
                    ExamAttempt.AttemptStatus.TERMINATED
                )
        );
        if (hasCompletedAttempt) {
            throw new RuntimeException("You have already attempted this exam. Multiple attempts are not allowed.");
        }

        // Check if exam is live and within registration window
        if (exam.getStartTime() != null) {
            LocalDateTime now = LocalDateTime.now();
            LocalDateTime start = exam.getStartTime();
            LocalDateTime endWindow = start.plusMinutes(15);

            if (now.isBefore(start)) {
                throw new RuntimeException("The exam has not started yet. Please wait.");
            }
            if (now.isAfter(endWindow)) {
                throw new RuntimeException("The registration window has closed. You can only join within 15 minutes of the start time.");
            }
        }

        ExamAttempt attempt = new ExamAttempt();
        attempt.setExam(exam);
        attempt.setStudent(student);
        attempt.setTotalQuestions((int) questionRepository.countByExamId(examId));
        attempt.setAnsweredQuestions(0);
        attempt = attemptRepository.save(attempt);

        return buildExamSession(attempt, exam);
    }

    private Map<String, Object> buildExamSession(ExamAttempt attempt, Exam exam) {
        Map<String, Object> session = new HashMap<>();
        session.put("attemptId", attempt.getId());
        session.put("examId", exam.getId());
        session.put("examTitle", exam.getTitle());
        session.put("duration", exam.getDuration());
        session.put("totalQuestions", attempt.getTotalQuestions());
        session.put("startTime", attempt.getStartTime().toString());
        session.put("isAdaptive", exam.getIsAdaptive());

        // Load questions (without correct answers for students)
        List<Question> questions = questionRepository.findByExamId(exam.getId());
        List<Map<String, Object>> questionList = questions.stream().map(q -> {
            Map<String, Object> qMap = new HashMap<>();
            qMap.put("id", q.getId());
            qMap.put("type", q.getType().name());
            qMap.put("text", q.getText());
            qMap.put("marks", q.getMarks());
            qMap.put("difficulty", q.getDifficulty().name());

            if (q.getType() == Question.QuestionType.MCQ) {
                List<Map<String, Object>> opts = optionRepository.findByQuestionId(q.getId()).stream()
                        .map(o -> {
                            Map<String, Object> oMap = new HashMap<>();
                            oMap.put("id", o.getId());
                            oMap.put("text", o.getText());
                            return oMap;
                        }).collect(Collectors.toList());
                qMap.put("options", opts);
            }

            return qMap;
        }).collect(Collectors.toList());

        session.put("questions", questionList);

        // Load existing answers
        List<Answer> answers = answerRepository.findByAttemptId(attempt.getId());
        Map<Long, Long> savedAnswers = new HashMap<>();
        for (Answer a : answers) {
            if (a.getSelectedOption() != null) {
                savedAnswers.put(a.getQuestion().getId(), a.getSelectedOption().getId());
            }
        }
        session.put("savedAnswers", savedAnswers);

        return session;
    }

    @Transactional
    public Map<String, Object> submitAnswer(ExamEngineDTO.SubmitAnswerRequest request) {
        ExamAttempt attempt = attemptRepository.findById(request.getAttemptId())
                .orElseThrow(() -> new RuntimeException("Attempt not found"));

        Question question = questionRepository.findById(request.getQuestionId())
                .orElseThrow(() -> new RuntimeException("Question not found"));

        // Find or create answer
        Answer answer = answerRepository.findByAttemptIdAndQuestionId(request.getAttemptId(), request.getQuestionId())
                .orElse(new Answer());

        answer.setAttempt(attempt);
        answer.setQuestion(question);
        answer.setTimeSpent(request.getTimeSpent());

        if (request.getSelectedOptionId() != null) {
            QuestionOption option = optionRepository.findById(request.getSelectedOptionId())
                    .orElseThrow(() -> new RuntimeException("Option not found"));
            answer.setSelectedOption(option);
            answer.setIsCorrect(option.getIsCorrect());
            answer.setMarksObtained(option.getIsCorrect() ? question.getMarks().doubleValue() : 0.0);
        }

        if (request.getTextAnswer() != null) {
            answer.setTextAnswer(request.getTextAnswer());
        }

        answerRepository.save(answer);

        // Update answered count
        long answeredCount = answerRepository.countByAttemptId(request.getAttemptId());
        attempt.setAnsweredQuestions((int) answeredCount);
        attemptRepository.save(attempt);

        Map<String, Object> result = new HashMap<>();
        result.put("saved", true);
        result.put("answeredCount", answeredCount);

        // Adaptive logic: return next question difficulty hint
        if (attempt.getExam().getIsAdaptive() != null && attempt.getExam().getIsAdaptive()) {
            AdaptiveLog log = new AdaptiveLog();
            log.setAttempt(attempt);
            log.setQuestion(question);
            log.setDifficultyLevel(question.getDifficulty());
            log.setWasCorrect(answer.getIsCorrect());
            log.setSequence((int) adaptiveLogRepository.countByAttemptId(attempt.getId()) + 1);
            adaptiveLogRepository.save(log);

            String nextDifficulty = answer.getIsCorrect() != null && answer.getIsCorrect()
                    ? getHarderDifficulty(question.getDifficulty())
                    : getEasierDifficulty(question.getDifficulty());
            result.put("nextDifficulty", nextDifficulty);
        }

        return result;
    }

    @Transactional
    public Map<String, Object> submitExam(Long attemptId, boolean isAutoSubmit) {
        ExamAttempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() -> new RuntimeException("Attempt not found"));

        if (attempt.getStatus() != ExamAttempt.AttemptStatus.IN_PROGRESS) {
            throw new RuntimeException("Exam is already submitted");
        }

        attempt.setStatus(isAutoSubmit ? ExamAttempt.AttemptStatus.AUTO_SUBMITTED : ExamAttempt.AttemptStatus.SUBMITTED);
        attempt.setEndTime(LocalDateTime.now());
        attemptRepository.save(attempt);

        // Calculate results
        List<Answer> answers = answerRepository.findByAttemptId(attemptId);
        int correct = 0, wrong = 0;
        double totalScore = 0;

        for (Answer a : answers) {
            if (a.getIsCorrect() != null && a.getIsCorrect()) {
                correct++;
                totalScore += a.getMarksObtained() != null ? a.getMarksObtained() : 0;
            } else {
                wrong++;
            }
        }

        int totalQuestions = attempt.getTotalQuestions() != null ? attempt.getTotalQuestions() : 0;
        int unanswered = totalQuestions - correct - wrong;
        double percentage = totalQuestions > 0 ? (totalScore / attempt.getExam().getTotalMarks()) * 100 : 0;

        attempt.setScore(totalScore);
        attemptRepository.save(attempt);

        Result result = new Result();
        result.setAttempt(attempt);
        result.setTotalScore(totalScore);
        result.setPercentage(percentage);
        result.setGrade(calculateGrade(percentage));
        result.setCorrectAnswers(correct);
        result.setWrongAnswers(wrong);
        result.setUnanswered(unanswered);
        result.setTimeTaken((int) ChronoUnit.SECONDS.between(attempt.getStartTime(), attempt.getEndTime()));
        resultRepository.save(result);

        // Generate analytics
        Analytics analytics = new Analytics();
        analytics.setAttempt(attempt);
        analytics.setAccuracy(totalQuestions > 0 ? ((double) correct / totalQuestions) * 100 : 0);
        analytics.setAvgTimePerQuestion(answers.stream()
                .mapToInt(a -> a.getTimeSpent() != null ? a.getTimeSpent() : 0)
                .average().orElse(0));
        analytics.setSpeedRating(analytics.getAvgTimePerQuestion() < 30 ? "FAST"
                : analytics.getAvgTimePerQuestion() < 60 ? "MODERATE" : "SLOW");
        analyticsRepository.save(analytics);

        Map<String, Object> response = new HashMap<>();
        response.put("resultId", result.getId());
        response.put("totalScore", totalScore);
        response.put("percentage", percentage);
        response.put("grade", result.getGrade());
        response.put("correctAnswers", correct);
        response.put("wrongAnswers", wrong);
        response.put("unanswered", unanswered);
        response.put("timeTaken", result.getTimeTaken());
        return response;
    }

    @Transactional
    public void reportAntiCheat(ExamEngineDTO.AntiCheatReport report) {
        ExamAttempt attempt = attemptRepository.findById(report.getAttemptId())
                .orElseThrow(() -> new RuntimeException("Attempt not found"));
        attempt.setTabSwitches(report.getTabSwitches());
        String existing = attempt.getSuspiciousActivities() != null ? attempt.getSuspiciousActivities() : "";
        attempt.setSuspiciousActivities(existing + report.getActivity() + "; ");
        attemptRepository.save(attempt);
    }

    private String calculateGrade(double percentage) {
        if (percentage >= 90) return "A+";
        if (percentage >= 80) return "A";
        if (percentage >= 70) return "B+";
        if (percentage >= 60) return "B";
        if (percentage >= 50) return "C";
        if (percentage >= 40) return "D";
        return "F";
    }

    private String getHarderDifficulty(Question.Difficulty current) {
        return switch (current) {
            case EASY -> "MEDIUM";
            case MEDIUM -> "HARD";
            case HARD -> "HARD";
        };
    }

    private String getEasierDifficulty(Question.Difficulty current) {
        return switch (current) {
            case EASY -> "EASY";
            case MEDIUM -> "EASY";
            case HARD -> "MEDIUM";
        };
    }
}
