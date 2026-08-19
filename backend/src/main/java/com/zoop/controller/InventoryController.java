package com.zoop.controller;

import com.zoop.dto.InventoryDtos.*;
import com.zoop.service.InventoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/inventory")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;

    @GetMapping
    public List<InventoryResponse> listByStore(@RequestParam Long darkStoreId) {
        return inventoryService.listByStore(darkStoreId);
    }

    @GetMapping("/low-stock")
    public List<InventoryResponse> lowStock() {
        return inventoryService.lowStock();
    }

    @PutMapping
    public InventoryResponse upsert(@Valid @RequestBody UpsertInventoryRequest req) {
        return inventoryService.upsert(req);
    }
}
