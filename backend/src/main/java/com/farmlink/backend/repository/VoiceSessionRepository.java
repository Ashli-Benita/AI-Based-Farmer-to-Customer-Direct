package com.farmlink.backend.repository;

import com.farmlink.backend.entity.VoiceSession;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface VoiceSessionRepository extends JpaRepository<VoiceSession, Long> {

    @Query("""
            SELECT vs FROM VoiceSession vs
            LEFT JOIN FETCH vs.createdProduct cp
            WHERE vs.user.id = :userId
            ORDER BY vs.createdAt DESC
            """)
    List<VoiceSession> findRecentByUserId(@Param("userId") Long userId);

    @Query("""
            SELECT vs FROM VoiceSession vs
            LEFT JOIN FETCH vs.user u
            LEFT JOIN FETCH vs.createdProduct cp
            WHERE vs.id = :id
            """)
    Optional<VoiceSession> findDetailedById(@Param("id") Long id);

    long countByUserId(Long userId);
}
