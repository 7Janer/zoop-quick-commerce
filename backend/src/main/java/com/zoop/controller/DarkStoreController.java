package com.zoop.controller;

import com.zoop.dto.DarkStoreDtos.*;
import com.zoop.service.DarkStoreService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class DarkStoreController {

    private final DarkStoreService darkStoreService;

    @GetMapping("/api/darkstores")
    public List<DarkStoreResponse> list() {
        return darkStoreService.list();
    }

    @PostMapping("/api/admin/darkstores")
    public ResponseEntity<DarkStoreResponse> create(@Valid @RequestBody DarkStoreRequest req) {
        return ResponseEntity.ok(darkStoreService.create(req));
    }

    @PutMapping("/api/admin/darkstores/{id}")
    public ResponseEntity<DarkStoreResponse> update(@PathVariable Long id, @Valid @RequestBody DarkStoreRequest req) {
        return ResponseEntity.ok(darkStoreService.update(id, req));
    }

    @PatchMapping("/api/admin/darkstores/{id}/active")
    public ResponseEntity<Void> setActive(@PathVariable Long id, @RequestParam boolean active) {
        darkStoreService.setActive(id, active);
        return ResponseEntity.noContent().build();
    }
}
