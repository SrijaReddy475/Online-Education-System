package com.examforge.repository;

import com.examforge.entity.Analytics;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.List;

@Repository
public interface AnalyticsRepository extends JpaRepository<Analytics, Long> {
    Optional<Analytics> findByAttemptId(Long attemptId);
    List<Analytics> findByAttemptStudentId(Long studentId);
}
