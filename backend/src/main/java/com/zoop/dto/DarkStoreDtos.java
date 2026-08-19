package com.zoop.dto;

import jakarta.validation.constraints.NotBlank;

public class DarkStoreDtos {
    public record DarkStoreRequest(@NotBlank String name, String address, Double lat, Double lng) {}
    public record DarkStoreResponse(Long id, String name, String address, Double lat, Double lng, boolean active) {}
}
