package com.examforge.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "exam_attempts")
public class ExamAttempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exam_id", nullable = false)
    private Exam exam;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @Column(name = "start_time")
    private LocalDateTime startTime;

    @Column(name = "end_time")
    private LocalDateTime endTime;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AttemptStatus status;

    @Column
    private Double score;

    @Column(name = "total_questions")
    private Integer totalQuestions;

    @Column(name = "answered_questions")
    private Integer answeredQuestions;

    @Column(name = "tab_switches")
    private Integer tabSwitches = 0;

    @Column(name = "suspicious_activities", columnDefinition = "TEXT")
    private String suspiciousActivities;

    public enum AttemptStatus {
        IN_PROGRESS, SUBMITTED, AUTO_SUBMITTED, TIMED_OUT, TERMINATED
    }

    @PrePersist
    protected void onCreate() {
        if (status == null) status = AttemptStatus.IN_PROGRESS;
        startTime = LocalDateTime.now();
    }

    public ExamAttempt() {}

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Exam getExam() { return exam; }
    public void setExam(Exam exam) { this.exam = exam; }

    public User getStudent() { return student; }
    public void setStudent(User student) { this.student = student; }

    public LocalDateTime getStartTime() { return startTime; }
    public void setStartTime(LocalDateTime startTime) { this.startTime = startTime; }

    public LocalDateTime getEndTime() { return endTime; }
    public void setEndTime(LocalDateTime endTime) { this.endTime = endTime; }

    public AttemptStatus getStatus() { return status; }
    public void setStatus(AttemptStatus status) { this.status = status; }

    public Double getScore() { return score; }
    public void setScore(Double score) { this.score = score; }

    public Integer getTotalQuestions() { return totalQuestions; }
    public void setTotalQuestions(Integer totalQuestions) { this.totalQuestions = totalQuestions; }

    public Integer getAnsweredQuestions() { return answeredQuestions; }
    public void setAnsweredQuestions(Integer answeredQuestions) { this.answeredQuestions = answeredQuestions; }

    public Integer getTabSwitches() { return tabSwitches; }
    public void setTabSwitches(Integer tabSwitches) { this.tabSwitches = tabSwitches; }

    public String getSuspiciousActivities() { return suspiciousActivities; }
    public void setSuspiciousActivities(String suspiciousActivities) { this.suspiciousActivities = suspiciousActivities; }
}
