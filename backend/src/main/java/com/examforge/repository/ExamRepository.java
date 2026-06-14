package com.examforge.repository;

import com.examforge.entity.Exam;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ExamRepository extends JpaRepository<Exam, Long> {
    List<Exam> findByStatus(Exam.ExamStatus status);
    List<Exam> findByCreatedById(Long adminId);
    long countByStatus(Exam.ExamStatus status);
}
