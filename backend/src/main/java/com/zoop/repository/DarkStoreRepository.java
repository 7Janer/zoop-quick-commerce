package com.zoop.repository;

import com.zoop.entity.DarkStore;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DarkStoreRepository extends JpaRepository<DarkStore, Long> {
    List<DarkStore> findByActiveTrue();
    Optional<DarkStore> findByNameIgnoreCase(String name);
}
