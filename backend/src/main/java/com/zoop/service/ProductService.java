package com.zoop.service;

import com.zoop.dto.ProductDtos.*;
import com.zoop.entity.Category;
import com.zoop.entity.Product;
import com.zoop.exception.ApiException;
import com.zoop.repository.CategoryRepository;
import com.zoop.repository.DarkStoreRepository;
import com.zoop.repository.InventoryRepository;
import com.zoop.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Comparator;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final InventoryRepository inventoryRepository;
    private final DarkStoreRepository darkStoreRepository;

    @Value("${app.delivery.max-radius-km:12}")
    private double maxRadiusKm;

    public List<ProductResponse> list(Long categoryId, String search, Double latitude, Double longitude) {
        List<Product> products;
        if (search != null && !search.isBlank()) {
            products = productRepository.findByNameContainingIgnoreCaseAndActiveTrue(search);
        } else if (categoryId != null) {
            products = productRepository.findByCategoryIdAndActiveTrue(categoryId);
        } else {
            products = productRepository.findByActiveTrue();
        }
        Long nearestStoreId = findNearestStoreId(latitude, longitude);
        boolean locationSupplied = latitude != null && longitude != null;
        return products.stream().map(p -> toResponse(p, nearestStoreId, locationSupplied)).toList();
    }

    public ProductResponse get(Long id) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new ApiException("Product not found", HttpStatus.NOT_FOUND));
        return toResponse(p, null, false);
    }

    @Transactional
    public ProductResponse create(ProductRequest req) {
        Category category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ApiException("Category not found", HttpStatus.NOT_FOUND));
        Product p = Product.builder()
                .name(req.name())
                .description(req.description())
                .imageUrl(req.imageUrl())
                .price(req.price())
                .mrp(req.mrp())
                .unit(req.unit())
                .category(category)
                .active(true)
                .build();
        return toResponse(productRepository.save(p), null, false);
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest req) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new ApiException("Product not found", HttpStatus.NOT_FOUND));
        Category category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ApiException("Category not found", HttpStatus.NOT_FOUND));
        p.setName(req.name());
        p.setDescription(req.description());
        p.setImageUrl(req.imageUrl());
        p.setPrice(req.price());
        p.setMrp(req.mrp());
        p.setUnit(req.unit());
        p.setCategory(category);
        return toResponse(productRepository.save(p), null, false);
    }

    @Transactional
    public void delete(Long id) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new ApiException("Product not found", HttpStatus.NOT_FOUND));
        p.setActive(false);
        productRepository.save(p);
    }

    private ProductResponse toResponse(Product p, Long darkStoreId, boolean locationSupplied) {
        int availableQty = !locationSupplied
                ? inventoryRepository.findByProductId(p.getId()).stream()
                        .mapToInt(i -> i.getQuantity() == null ? 0 : i.getQuantity()).sum()
                : darkStoreId == null ? 0
                : inventoryRepository.findByDarkStoreIdAndProductId(darkStoreId, p.getId())
                        .map(i -> i.getQuantity() == null ? 0 : i.getQuantity()).orElse(0);
        return new ProductResponse(
                p.getId(), p.getName(), p.getDescription(), p.getImageUrl(),
                p.getPrice(), p.getMrp(), p.getUnit(),
                p.getCategory().getId(), p.getCategory().getName(),
                availableQty, p.isActive()
        );
    }

    private Long findNearestStoreId(Double latitude, Double longitude) {
        if (latitude == null || longitude == null) return null;
        return darkStoreRepository.findByActiveTrue().stream()
                .filter(store -> store.getLat() != null && store.getLng() != null)
                .map(store -> new StoreDistance(store.getId(),
                        haversineKm(latitude, longitude, store.getLat(), store.getLng())))
                .filter(candidate -> candidate.distanceKm() <= maxRadiusKm)
                .min(Comparator.comparingDouble(StoreDistance::distanceKm))
                .map(StoreDistance::storeId)
                .orElse(null);
    }

    private double haversineKm(double lat1, double lng1, double lat2, double lng2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLng = Math.toRadians(lng2 - lng1);
        double a = Math.pow(Math.sin(dLat / 2), 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.pow(Math.sin(dLng / 2), 2);
        return 6371.0088 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    private record StoreDistance(Long storeId, double distanceKm) {}
}
