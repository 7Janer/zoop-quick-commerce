package com.zoop.dto;

import jakarta.validation.constraints.NotBlank;

public class CategoryDtos {
    public record CategoryRequest(@NotBlank String name, String imageUrl, Integer sortOrder) {}
    public record CategoryResponse(Long id, String name, String imageUrl, Integer sortOrder) {}
}
