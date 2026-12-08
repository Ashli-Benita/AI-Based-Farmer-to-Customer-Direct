package com.farmlink.backend.repository;

import com.farmlink.backend.entity.AssistantProfile;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AssistantProfileRepository extends JpaRepository<AssistantProfile, Long> {

    Optional<AssistantProfile> findByUserId(Long userId);
}
