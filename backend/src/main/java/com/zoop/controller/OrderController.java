package com.zoop.controller;

import com.zoop.dto.OrderDtos.*;
import com.zoop.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping("/api/orders")
    public OrderResponse placeOrder(@Valid @RequestBody PlaceOrderRequest req) {
        return orderService.placeOrder(req);
    }

    @PostMapping("/api/orders/preview")
    public OrderPreviewResponse previewOrder(@Valid @RequestBody PlaceOrderRequest req) {
        return orderService.previewOrder(req);
    }

    @GetMapping("/api/orders")
    public List<OrderResponse> myOrders() {
        return orderService.myOrders();
    }

    @GetMapping("/api/orders/{id}")
    public OrderResponse getOrder(@PathVariable Long id) {
        return orderService.getOrderForCurrentUser(id);
    }

    @PostMapping("/api/orders/{id}/cancel")
    public OrderResponse cancelOrder(@PathVariable Long id) {
        return orderService.cancelMyOrder(id);
    }

    @GetMapping("/api/admin/orders")
    public List<OrderResponse> allOrders() {
        return orderService.allOrders();
    }

    @PutMapping("/api/admin/orders/{id}/status")
    public OrderResponse updateStatus(@PathVariable Long id, @Valid @RequestBody UpdateStatusRequest req) {
        return orderService.updateStatus(id, req.status());
    }
}
