package com.farmlink.backend.repository;

import com.farmlink.backend.entity.AssistantProfile;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface AssistantProfileRepository extends JpaRepository<AssistantProfile, Long> {

    Optional<AssistantProfile> findByUserId(Long userId);

    @Query("SELECT ap FROM AssistantProfile ap JOIN FETCH ap.user u ORDER BY ap.createdAt DESC")
    List<AssistantProfile> findAllWithUser();
}
