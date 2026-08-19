package com.zoop.service;

import com.zoop.dto.SupportDtos.*;
import com.zoop.entity.*;
import com.zoop.exception.ApiException;
import com.zoop.repository.OrderRepository;
import com.zoop.repository.SupportTicketRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SupportService {
    private final SupportTicketRepository supportTicketRepository;
    private final OrderRepository orderRepository;
    private final CurrentUserService currentUserService;

    @Transactional
    public SupportResponse create(CreateSupportRequest req) {
        User customer = currentUserService.getCurrentUser();
        String contactPhone = req.contactPhone() == null || req.contactPhone().isBlank()
                ? customer.getPhone() : req.contactPhone();
        if (req.type() == SupportType.CALL
                && (contactPhone == null || !contactPhone.matches("^[6-9][0-9]{9}$"))) {
            throw new ApiException("Enter a valid 10-digit phone number for the callback", HttpStatus.BAD_REQUEST);
        }
        Order order = null;
        if (req.orderId() != null) {
            order = orderRepository.findById(req.orderId())
                    .orElseThrow(() -> new ApiException("Order not found", HttpStatus.NOT_FOUND));
            if (!order.getUser().getId().equals(customer.getId())) {
                throw new ApiException("You cannot request support for this order", HttpStatus.FORBIDDEN);
            }
        }

        SupportTicket ticket = SupportTicket.builder()
                .customer(customer)
                .order(order)
                .type(req.type())
                .message(req.message().trim())
                .contactPhone(contactPhone)
                .build();
        return toResponse(supportTicketRepository.save(ticket));
    }

    public List<SupportResponse> myTickets() {
        User customer = currentUserService.getCurrentUser();
        return supportTicketRepository.findByCustomerIdOrderByCreatedAtDesc(customer.getId())
                .stream().map(this::toResponse).toList();
    }

    public List<SupportResponse> allTickets() {
        return supportTicketRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(this::toResponse).toList();
    }

    @Transactional
    public SupportResponse updateStatus(Long id, SupportStatus status) {
        SupportTicket ticket = supportTicketRepository.findById(id)
                .orElseThrow(() -> new ApiException("Support request not found", HttpStatus.NOT_FOUND));
        ticket.setStatus(status);
        ticket.setResolvedAt(status == SupportStatus.RESOLVED ? Instant.now() : null);
        return toResponse(supportTicketRepository.save(ticket));
    }

    @Transactional
    public SupportResponse reply(Long id, String reply) {
        SupportTicket ticket = supportTicketRepository.findById(id)
                .orElseThrow(() -> new ApiException("Support request not found", HttpStatus.NOT_FOUND));
        ticket.setAdminReply(reply.trim());
        ticket.setRepliedAt(Instant.now());
        if (ticket.getStatus() == SupportStatus.OPEN) {
            ticket.setStatus(SupportStatus.IN_PROGRESS);
        }
        return toResponse(supportTicketRepository.save(ticket));
    }

    private SupportResponse toResponse(SupportTicket ticket) {
        User customer = ticket.getCustomer();
        return new SupportResponse(
                ticket.getId(), ticket.getOrder() != null ? ticket.getOrder().getId() : null,
                customer.getId(), customer.getName(), customer.getEmail(), ticket.getContactPhone(),
                ticket.getType(), ticket.getStatus(), ticket.getMessage(), ticket.getAdminReply(),
                ticket.getCreatedAt(), ticket.getRepliedAt(), ticket.getResolvedAt()
        );
    }
}
