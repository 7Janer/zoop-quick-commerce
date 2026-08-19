package com.zoop.service;

import com.zoop.dto.DashboardDtos.DashboardStats;
import com.zoop.entity.OrderStatus;
import com.zoop.entity.Role;
import com.zoop.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneOffset;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final InventoryService inventoryService;

    public DashboardStats getStats() {
        var orders = orderRepository.findAll();
        long totalOrders = orders.size();

        LocalDate today = LocalDate.now();
        long ordersToday = orders.stream()
                .filter(o -> o.getPlacedAt().atZone(ZoneOffset.UTC).toLocalDate().equals(today))
                .count();

        BigDecimal totalRevenue = orders.stream()
                .filter(o -> o.getStatus() != OrderStatus.CANCELLED)
                .map(o -> o.getGrandTotal())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long totalProducts = productRepository.count();
        long totalCustomers = userRepository.findAll().stream().filter(u -> u.getRole() == Role.CUSTOMER).count();

        return new DashboardStats(totalOrders, ordersToday, totalRevenue, totalProducts, totalCustomers, inventoryService.lowStock());
    }
}
