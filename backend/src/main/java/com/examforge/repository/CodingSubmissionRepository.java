package com.examforge.repository;

import com.examforge.entity.CodingSubmission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CodingSubmissionRepository extends JpaRepository<CodingSubmission, Long> {
    List<CodingSubmission> findByAttemptId(Long attemptId);
    List<CodingSubmission> findByAttemptIdAndQuestionId(Long attemptId, Long questionId);
}
