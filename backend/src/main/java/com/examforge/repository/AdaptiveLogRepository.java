package com.examforge.repository;

import com.examforge.entity.AdaptiveLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AdaptiveLogRepository extends JpaRepository<AdaptiveLog, Long> {
    List<AdaptiveLog> findByAttemptIdOrderBySequenceAsc(Long attemptId);
    Optional<AdaptiveLog> findTopByAttemptIdOrderBySequenceDesc(Long attemptId);
    long countByAttemptId(Long attemptId);
}
