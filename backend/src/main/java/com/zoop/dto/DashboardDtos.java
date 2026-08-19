package com.zoop.dto;

import java.math.BigDecimal;
import java.util.List;

public class DashboardDtos {
    public record DashboardStats(
            long totalOrders,
            long ordersToday,
            BigDecimal totalRevenue,
            long totalProducts,
            long totalCustomers,
            List<InventoryDtos.InventoryResponse> lowStockItems
    ) {}
}
