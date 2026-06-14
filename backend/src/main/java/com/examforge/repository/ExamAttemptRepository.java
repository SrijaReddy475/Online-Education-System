package com.examforge.repository;

import com.examforge.entity.ExamAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ExamAttemptRepository extends JpaRepository<ExamAttempt, Long> {
    List<ExamAttempt> findByStudentId(Long studentId);
    List<ExamAttempt> findByExamId(Long examId);
    Optional<ExamAttempt> findByExamIdAndStudentIdAndStatus(Long examId, Long studentId, ExamAttempt.AttemptStatus status);
    List<ExamAttempt> findByExamIdAndStatus(Long examId, ExamAttempt.AttemptStatus status);
    long countByExamId(Long examId);
    long countByStudentId(Long studentId);
    boolean existsByExamIdAndStudentIdAndStatusIn(Long examId, Long studentId, List<ExamAttempt.AttemptStatus> statuses);
}
