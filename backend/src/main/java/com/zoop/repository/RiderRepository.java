package com.zoop.repository;

import com.zoop.entity.Rider;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface RiderRepository extends JpaRepository<Rider, Long> {
    Optional<Rider> findByPhone(String phone);
    Optional<Rider> findFirstByDarkStoreIdAndActiveTrueOrderByIdAsc(Long darkStoreId);
}
