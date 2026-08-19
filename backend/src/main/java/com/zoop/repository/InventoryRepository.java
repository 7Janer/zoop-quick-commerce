package com.zoop.repository;

import com.zoop.entity.Inventory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;

public interface InventoryRepository extends JpaRepository<Inventory, Long> {
    List<Inventory> findByDarkStoreId(Long darkStoreId);
    Optional<Inventory> findByDarkStoreIdAndProductId(Long darkStoreId, Long productId);
    List<Inventory> findByProductId(Long productId);
    List<Inventory> findByQuantityLessThanEqual(Integer threshold);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select i from Inventory i join fetch i.product where i.darkStore.id = :storeId " +
            "and i.product.id in :productIds order by i.product.id")
    List<Inventory> lockForCheckout(@Param("storeId") Long storeId,
                                    @Param("productIds") List<Long> productIds);
}
