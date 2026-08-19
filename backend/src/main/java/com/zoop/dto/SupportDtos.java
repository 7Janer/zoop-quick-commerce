package com.zoop.dto;

import com.zoop.entity.SupportStatus;
import com.zoop.entity.SupportType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public class SupportDtos {
    public record CreateSupportRequest(
            Long orderId,
            @NotNull SupportType type,
            @NotBlank @Size(max = 500) String message,
            @Pattern(regexp = "^$|^[6-9][0-9]{9}$", message = "Enter a valid 10-digit Indian phone number") String contactPhone
    ) {}

    public record UpdateSupportStatusRequest(@NotNull SupportStatus status) {}

    public record ReplySupportRequest(@NotBlank @Size(max = 1000) String reply) {}

    public record SupportResponse(
            Long id,
            Long orderId,
            Long customerId,
            String customerName,
            String customerEmail,
            String customerPhone,
            SupportType type,
            SupportStatus status,
            String message,
            String adminReply,
            Instant createdAt,
            Instant repliedAt,
            Instant resolvedAt
    ) {}
}
