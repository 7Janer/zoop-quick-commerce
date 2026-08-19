package com.zoop.controller;

import com.zoop.dto.CartDtos.*;
import com.zoop.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @GetMapping
    public CartResponse getCart() {
        return cartService.getCart();
    }

    @PostMapping("/items")
    public CartResponse addItem(@Valid @RequestBody AddToCartRequest req) {
        return cartService.addItem(req);
    }

    @PutMapping("/items/{productId}")
    public CartResponse updateItem(@PathVariable Long productId, @Valid @RequestBody UpdateQuantityRequest req) {
        return cartService.updateItem(productId, req);
    }

    @DeleteMapping("/items/{productId}")
    public CartResponse removeItem(@PathVariable Long productId) {
        return cartService.removeItem(productId);
    }
}
