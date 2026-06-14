package com.examforge.repository;

import com.examforge.entity.VoiceResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface VoiceResponseRepository extends JpaRepository<VoiceResponse, Long> {
    List<VoiceResponse> findByAttemptId(Long attemptId);
}
