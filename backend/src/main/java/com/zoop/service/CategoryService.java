package com.zoop.service;

import com.zoop.dto.CategoryDtos.*;
import com.zoop.entity.Category;
import com.zoop.exception.ApiException;
import com.zoop.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public List<CategoryResponse> listAll() {
        return categoryRepository.findAll().stream()
                .sorted(Comparator.comparing(Category::getSortOrder))
                .map(this::toResponse)
                .toList();
    }

    public CategoryResponse create(CategoryRequest req) {
        Category c = Category.builder()
                .name(req.name())
                .imageUrl(req.imageUrl())
                .sortOrder(req.sortOrder() == null ? 0 : req.sortOrder())
                .build();
        return toResponse(categoryRepository.save(c));
    }

    public CategoryResponse update(Long id, CategoryRequest req) {
        Category c = categoryRepository.findById(id)
                .orElseThrow(() -> new ApiException("Category not found", HttpStatus.NOT_FOUND));
        c.setName(req.name());
        c.setImageUrl(req.imageUrl());
        if (req.sortOrder() != null) c.setSortOrder(req.sortOrder());
        return toResponse(categoryRepository.save(c));
    }

    public void delete(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new ApiException("Category not found", HttpStatus.NOT_FOUND);
        }
        categoryRepository.deleteById(id);
    }

    private CategoryResponse toResponse(Category c) {
        return new CategoryResponse(c.getId(), c.getName(), c.getImageUrl(), c.getSortOrder());
    }
}
