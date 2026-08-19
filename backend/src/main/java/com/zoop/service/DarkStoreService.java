package com.zoop.service;

import com.zoop.dto.DarkStoreDtos.*;
import com.zoop.entity.DarkStore;
import com.zoop.exception.ApiException;
import com.zoop.repository.DarkStoreRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DarkStoreService {

    private final DarkStoreRepository darkStoreRepository;

    public List<DarkStoreResponse> list() {
        return darkStoreRepository.findAll().stream().map(this::toResponse).toList();
    }

    public DarkStoreResponse create(DarkStoreRequest req) {
        DarkStore store = DarkStore.builder()
                .name(req.name()).address(req.address()).lat(req.lat()).lng(req.lng()).active(true)
                .build();
        return toResponse(darkStoreRepository.save(store));
    }

    public DarkStoreResponse update(Long id, DarkStoreRequest req) {
        DarkStore store = darkStoreRepository.findById(id)
                .orElseThrow(() -> new ApiException("Dark store not found", HttpStatus.NOT_FOUND));
        store.setName(req.name());
        store.setAddress(req.address());
        store.setLat(req.lat());
        store.setLng(req.lng());
        return toResponse(darkStoreRepository.save(store));
    }

    public void setActive(Long id, boolean active) {
        DarkStore store = darkStoreRepository.findById(id)
                .orElseThrow(() -> new ApiException("Dark store not found", HttpStatus.NOT_FOUND));
        store.setActive(active);
        darkStoreRepository.save(store);
    }

    private DarkStoreResponse toResponse(DarkStore s) {
        return new DarkStoreResponse(s.getId(), s.getName(), s.getAddress(), s.getLat(), s.getLng(), s.isActive());
    }
}
