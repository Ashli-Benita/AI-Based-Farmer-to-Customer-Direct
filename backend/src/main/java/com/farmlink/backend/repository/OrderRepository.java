package com.farmlink.backend.repository;

import com.farmlink.backend.entity.Order;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OrderRepository extends JpaRepository<Order, Long> {

    @Query("""
            SELECT DISTINCT o FROM Order o
            JOIN FETCH o.buyer b
            JOIN FETCH o.items i
            JOIN FETCH i.product p
            JOIN FETCH i.farmer f
            JOIN FETCH f.user fu
            WHERE b.id = :buyerUserId
            ORDER BY o.createdAt DESC
            """)
    List<Order> findDetailedByBuyerId(@Param("buyerUserId") Long buyerUserId);

    @Query("""
            SELECT DISTINCT o FROM Order o
            JOIN FETCH o.buyer b
            JOIN FETCH o.items i
            JOIN FETCH i.product p
            JOIN FETCH i.farmer f
            JOIN FETCH f.user fu
            WHERE f.id = :farmerProfileId
            ORDER BY o.createdAt DESC
            """)
    List<Order> findDetailedByFarmerProfileId(@Param("farmerProfileId") Long farmerProfileId);

    @Query("""
            SELECT DISTINCT o FROM Order o
            JOIN FETCH o.buyer b
            JOIN FETCH o.items i
            JOIN FETCH i.product p
            JOIN FETCH i.farmer f
            JOIN FETCH f.user fu
            ORDER BY o.createdAt DESC
            """)
    List<Order> findAllDetailed();

    @Query("""
            SELECT DISTINCT o FROM Order o
            JOIN FETCH o.buyer b
            JOIN FETCH o.items i
            JOIN FETCH i.product p
            JOIN FETCH i.farmer f
            JOIN FETCH f.user fu
            WHERE o.id = :id
            """)
    Optional<Order> findDetailedById(@Param("id") Long id);

    long countByBuyerId(Long buyerUserId);
}
