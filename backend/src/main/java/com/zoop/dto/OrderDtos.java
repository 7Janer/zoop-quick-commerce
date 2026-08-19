package com.zoop.dto;

import com.zoop.entity.OrderStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public class OrderDtos {

    public record PlaceOrderRequest(
            @NotBlank @Size(min = 5, max = 250) String addressLine,
            @NotBlank @Size(min = 2, max = 80) String city,
            @NotBlank @Pattern(regexp = "^[1-9][0-9]{5}$", message = "Enter a valid 6-digit Indian pincode") String pincode,
            @NotNull @DecimalMin("-90.0") @DecimalMax("90.0") Double latitude,
            @NotNull @DecimalMin("-180.0") @DecimalMax("180.0") Double longitude,
            @DecimalMin("0.0") BigDecimal expectedGrandTotal
    ) {}

    public record UpdateStatusRequest(@NotNull OrderStatus status) {}

    public record OrderItemResponse(Long productId, String productName, BigDecimal price, Integer quantity) {}

    public record OrderPreviewResponse(
            String darkStoreName,
            Double distanceKm,
            Integer estimatedMinutes,
            Instant estimatedDeliveryAt,
            BigDecimal itemsTotal,
            BigDecimal deliveryFee,
            BigDecimal grandTotal,
            boolean cartValueChanged
    ) {}

    public record OrderResponse(
            Long id,
            OrderStatus status,
            String addressLine,
            String city,
            String pincode,
            String darkStoreName,
            String riderName,
            String riderPhone,
            String riderVehicleNumber,
            Double distanceKm,
            Integer estimatedMinutes,
            Instant estimatedDeliveryAt,
            BigDecimal itemsTotal,
            BigDecimal deliveryFee,
            BigDecimal grandTotal,
            List<OrderItemResponse> items,
            Instant placedAt,
            Instant cancellableUntil,
            boolean canCancel,
            Instant deliveredAt,
            Instant cancelledAt
    ) {}
}
