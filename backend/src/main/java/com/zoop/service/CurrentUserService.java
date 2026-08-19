package com.zoop.service;

import com.zoop.entity.User;
import com.zoop.exception.ApiException;
import com.zoop.repository.UserRepository;
import com.zoop.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CurrentUserService {

    private final UserRepository userRepository;

    public User getCurrentUser() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof CustomUserDetails cud) {
            return cud.getUser();
        }
        throw new ApiException("Not authenticated", HttpStatus.UNAUTHORIZED);
    }
}
