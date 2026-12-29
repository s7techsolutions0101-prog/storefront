package com.dairyfarm.repository;

import com.dairyfarm.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    /** Keeps past order lines when their product is deleted. */
    @Modifying
    @Query("update OrderItem i set i.product = null where i.product.id = :productId")
    void detachProduct(@Param("productId") Long productId);
}
