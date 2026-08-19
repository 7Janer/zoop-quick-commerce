package com.zoop.controller;

import com.zoop.dto.SupportDtos.*;
import com.zoop.service.SupportService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequiredArgsConstructor
public class SupportController {
    private final SupportService supportService;

    @PostMapping("/api/support")
    public SupportResponse create(@Valid @RequestBody CreateSupportRequest req) {
        return supportService.create(req);
    }

    @GetMapping("/api/support")
    public List<SupportResponse> myTickets() {
        return supportService.myTickets();
    }

    @GetMapping("/api/admin/support")
    public List<SupportResponse> allTickets() {
        return supportService.allTickets();
    }

    @PutMapping("/api/admin/support/{id}/status")
    public SupportResponse updateStatus(@PathVariable Long id,
                                        @Valid @RequestBody UpdateSupportStatusRequest req) {
        return supportService.updateStatus(id, req.status());
    }

    @PutMapping("/api/admin/support/{id}/reply")
    public SupportResponse reply(@PathVariable Long id, @Valid @RequestBody ReplySupportRequest req) {
        return supportService.reply(id, req.reply());
    }
}
