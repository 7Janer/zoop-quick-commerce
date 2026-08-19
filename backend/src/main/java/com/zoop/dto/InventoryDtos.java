package com.zoop.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class InventoryDtos {

    public record UpsertInventoryRequest(
            @NotNull Long darkStoreId,
            @NotNull Long productId,
            @Min(0) Integer quantity,
            Integer lowStockThreshold
    ) {}

    public record InventoryResponse(
            Long id,
            Long darkStoreId,
            String darkStoreName,
            Long productId,
            String productName,
            Integer quantity,
            Integer lowStockThreshold
    ) {}
}
