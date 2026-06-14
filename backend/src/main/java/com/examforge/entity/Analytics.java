package com.examforge.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "analytics")
public class Analytics {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "attempt_id", nullable = false)
    private ExamAttempt attempt;

    @Column
    private Double accuracy;

    @Column(name = "avg_time_per_question")
    private Double avgTimePerQuestion;

    @Column(name = "subject_scores", columnDefinition = "JSON")
    private String subjectScores; // JSON map of topic -> score

    @Column(name = "difficulty_breakdown", columnDefinition = "JSON")
    private String difficultyBreakdown; // JSON map of difficulty -> count correct

    @Column(name = "speed_rating")
    private String speedRating; // FAST, MODERATE, SLOW

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Analytics() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public ExamAttempt getAttempt() { return attempt; }
    public void setAttempt(ExamAttempt attempt) { this.attempt = attempt; }

    public Double getAccuracy() { return accuracy; }
    public void setAccuracy(Double accuracy) { this.accuracy = accuracy; }

    public Double getAvgTimePerQuestion() { return avgTimePerQuestion; }
    public void setAvgTimePerQuestion(Double avgTimePerQuestion) { this.avgTimePerQuestion = avgTimePerQuestion; }

    public String getSubjectScores() { return subjectScores; }
    public void setSubjectScores(String subjectScores) { this.subjectScores = subjectScores; }

    public String getDifficultyBreakdown() { return difficultyBreakdown; }
    public void setDifficultyBreakdown(String difficultyBreakdown) { this.difficultyBreakdown = difficultyBreakdown; }

    public String getSpeedRating() { return speedRating; }
    public void setSpeedRating(String speedRating) { this.speedRating = speedRating; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
