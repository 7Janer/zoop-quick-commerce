package com.zoop.service;

import com.zoop.dto.CustomerDtos.AdminCustomerResponse;
import com.zoop.entity.Role;
import com.zoop.repository.OrderRepository;
import com.zoop.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminCustomerService {
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    public List<AdminCustomerResponse> list() {
        return userRepository.findByRoleOrderByCreatedAtDesc(Role.CUSTOMER).stream()
                .map(user -> new AdminCustomerResponse(
                        user.getId(), user.getName(), user.getEmail(), user.getPhone(),
                        orderRepository.countByUserId(user.getId()), user.getCreatedAt()))
                .toList();
    }
}
