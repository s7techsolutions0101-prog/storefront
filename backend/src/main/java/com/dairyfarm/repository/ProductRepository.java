package com.dairyfarm.repository;

import com.dairyfarm.entity.Product;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductRepository extends JpaRepository<Product, Long> {

    /** Filtered, paged catalogue. Null arguments mean "no filter". */
    @EntityGraph(attributePaths = "category")
    @Query("""
            select p from Product p
            where (:categoryId is null or p.category.id = :categoryId)
              and (:search is null
                   or lower(p.name) like lower(concat('%', :search, '%'))
                   or lower(p.description) like lower(concat('%', :search, '%')))
            """)
    Page<Product> search(@Param("categoryId") Long categoryId, @Param("search") String search, Pageable pageable);

    @EntityGraph(attributePaths = "category")
    Optional<Product> findWithCategoryById(Long id);

    @EntityGraph(attributePaths = "category")
    List<Product> findTop4ByCategoryIdAndIdNotOrderByNameAsc(Long categoryId, Long id);

    @EntityGraph(attributePaths = "category")
    List<Product> findByFeaturedTrueOrderByNameAsc();

    /** Row lock so two orders placed at once cannot both take the last unit. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Product p where p.id = :id")
    Optional<Product> findByIdForUpdate(@Param("id") Long id);

    long countByAvailableTrueAndStockQuantityGreaterThan(int stock);

    long countByAvailableTrueAndStockQuantity(int stock);

    long countByAvailableFalse();

    boolean existsByCategoryId(Long categoryId);
}
