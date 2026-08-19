package com.zoop.repository;

import com.zoop.entity.PasswordResetCode;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PasswordResetCodeRepository extends JpaRepository<PasswordResetCode, Long> {
    Optional<PasswordResetCode> findTopByUserIdAndUsedFalseOrderByCreatedAtDesc(Long userId);
}
