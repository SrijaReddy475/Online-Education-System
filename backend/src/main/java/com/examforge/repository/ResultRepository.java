package com.examforge.repository;

import com.examforge.entity.Result;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.List;

@Repository
public interface ResultRepository extends JpaRepository<Result, Long> {
    Optional<Result> findByAttemptId(Long attemptId);
    List<Result> findByAttemptStudentId(Long studentId);
    List<Result> findByAttemptExamId(Long examId);
}
