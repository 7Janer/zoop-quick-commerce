package com.zoop.dto;

import java.time.Instant;

public class CustomerDtos {
    public record AdminCustomerResponse(
            Long id,
            String name,
            String email,
            String phone,
            long orderCount,
            Instant createdAt
    ) {}
}
