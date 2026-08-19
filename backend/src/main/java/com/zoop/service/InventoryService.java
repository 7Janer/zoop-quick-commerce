package com.zoop.service;

import com.zoop.dto.InventoryDtos.*;
import com.zoop.entity.DarkStore;
import com.zoop.entity.Inventory;
import com.zoop.entity.Product;
import com.zoop.exception.ApiException;
import com.zoop.repository.DarkStoreRepository;
import com.zoop.repository.InventoryRepository;
import com.zoop.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class InventoryService {

    private final InventoryRepository inventoryRepository;
    private final DarkStoreRepository darkStoreRepository;
    private final ProductRepository productRepository;

    public List<InventoryResponse> listByStore(Long darkStoreId) {
        return inventoryRepository.findByDarkStoreId(darkStoreId).stream().map(this::toResponse).toList();
    }

    public List<InventoryResponse> lowStock() {
        return inventoryRepository.findAll().stream()
                .filter(i -> i.getQuantity() != null && i.getLowStockThreshold() != null && i.getQuantity() <= i.getLowStockThreshold())
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public InventoryResponse upsert(UpsertInventoryRequest req) {
        DarkStore store = darkStoreRepository.findById(req.darkStoreId())
                .orElseThrow(() -> new ApiException("Dark store not found", HttpStatus.NOT_FOUND));
        Product product = productRepository.findById(req.productId())
                .orElseThrow(() -> new ApiException("Product not found", HttpStatus.NOT_FOUND));

        Inventory inv = inventoryRepository.findByDarkStoreIdAndProductId(req.darkStoreId(), req.productId())
                .orElse(Inventory.builder().darkStore(store).product(product).build());

        inv.setQuantity(req.quantity());
        if (req.lowStockThreshold() != null) {
            inv.setLowStockThreshold(req.lowStockThreshold());
        }
        return toResponse(inventoryRepository.save(inv));
    }

    private InventoryResponse toResponse(Inventory i) {
        return new InventoryResponse(
                i.getId(), i.getDarkStore().getId(), i.getDarkStore().getName(),
                i.getProduct().getId(), i.getProduct().getName(),
                i.getQuantity(), i.getLowStockThreshold()
        );
    }
}
