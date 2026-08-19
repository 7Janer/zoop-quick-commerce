package com.zoop.controller;

import com.zoop.dto.CustomerDtos.AdminCustomerResponse;
import com.zoop.service.AdminCustomerService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
@RequiredArgsConstructor
public class AdminCustomerController {
    private final AdminCustomerService adminCustomerService;

    @GetMapping("/api/admin/customers")
    public List<AdminCustomerResponse> list() {
        return adminCustomerService.list();
    }
}
