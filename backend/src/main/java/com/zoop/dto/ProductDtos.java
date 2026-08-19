package com.zoop.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public class ProductDtos {

    public record ProductRequest(
            @NotBlank String name,
            String description,
            String imageUrl,
            @NotNull @Positive BigDecimal price,
            BigDecimal mrp,
            String unit,
            @NotNull Long categoryId
    ) {}

    public record ProductResponse(
            Long id,
            String name,
            String description,
            String imageUrl,
            BigDecimal price,
            BigDecimal mrp,
            String unit,
            Long categoryId,
            String categoryName,
            Integer availableQuantity,
            boolean active
    ) {}
}
