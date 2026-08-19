package com.zoop.controller;

import com.zoop.dto.DashboardDtos.DashboardStats;
import com.zoop.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/api/admin/dashboard/stats")
    public DashboardStats stats() {
        return dashboardService.getStats();
    }
}
