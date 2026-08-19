package com.zoop.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;

public class CartDtos {

    public record AddToCartRequest(@NotNull Long productId, @Min(1) Integer quantity) {}
    public record UpdateQuantityRequest(@Min(0) Integer quantity) {}

    public record CartItemResponse(
            Long productId,
            String productName,
            String imageUrl,
            String unit,
            BigDecimal price,
            BigDecimal previousPrice,
            boolean priceChanged,
            Integer quantity,
            BigDecimal lineTotal
    ) {}

    public record CartResponse(
            List<CartItemResponse> items,
            BigDecimal itemsTotal,
            BigDecimal deliveryFee,
            BigDecimal grandTotal,
            boolean hasPriceChanges,
            BigDecimal freeDeliveryAbove,
            BigDecimal amountForFreeDelivery
    ) {}
}
