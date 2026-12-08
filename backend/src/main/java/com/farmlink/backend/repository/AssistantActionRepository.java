package com.farmlink.backend.repository;

import com.farmlink.backend.entity.AssistantAction;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AssistantActionRepository extends JpaRepository<AssistantAction, Long> {

    @Query("""
            SELECT aa FROM AssistantAction aa
            JOIN FETCH aa.assistant a
            JOIN FETCH a.user au
            JOIN FETCH aa.farmer f
            JOIN FETCH f.user fu
            LEFT JOIN FETCH aa.product p
            WHERE a.id = :assistantId
            ORDER BY aa.performedAt DESC
            """)
    List<AssistantAction> findDetailedByAssistantId(@Param("assistantId") Long assistantId);

    long countByAssistantId(Long assistantId);
}
