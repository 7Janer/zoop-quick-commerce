package com.zoop.service;

import com.zoop.dto.AuthDtos.*;
import com.zoop.entity.Role;
import com.zoop.entity.User;
import com.zoop.entity.PasswordResetCode;
import com.zoop.entity.PendingRegistration;
import com.zoop.entity.VerificationChannel;
import com.zoop.exception.ApiException;
import com.zoop.repository.UserRepository;
import com.zoop.repository.PasswordResetCodeRepository;
import com.zoop.repository.PendingRegistrationRepository;
import com.zoop.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final PasswordResetCodeRepository passwordResetCodeRepository;
    private final PendingRegistrationRepository pendingRegistrationRepository;
    private final OtpDeliveryService otpDeliveryService;

    @Value("${app.auth.demo-otp-enabled:true}")
    private boolean demoOtpEnabled;

    private final SecureRandom secureRandom = new SecureRandom();

    @Transactional
    public StartRegistrationResponse startRegistration(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new ApiException("An account with this email already exists", HttpStatus.CONFLICT);
        }
        if (userRepository.existsByPhone(req.phone())) {
            throw new ApiException("An account with this phone number already exists", HttpStatus.CONFLICT);
        }
        String code = generateCode();
        PendingRegistration pending = PendingRegistration.builder()
                .name(req.name().trim())
                .email(email)
                .passwordHash(passwordEncoder.encode(req.password()))
                .phone(req.phone())
                .codeHash(passwordEncoder.encode(code))
                .channel(req.channel())
                .expiresAt(Instant.now().plus(10, ChronoUnit.MINUTES))
                .build();
        pendingRegistrationRepository.save(pending);

        boolean delivered = req.channel() == VerificationChannel.EMAIL
                && otpDeliveryService.sendRegistrationEmail(email, code);
        String destination = req.channel() == VerificationChannel.EMAIL ? email : req.phone();
        String message = delivered
                ? "Verification code sent to " + destination
                : "Demo verification code generated for " + destination;
        return new StartRegistrationResponse(
                pending.getId(), message, !delivered && demoOtpEnabled ? code : null, delivered);
    }

    @Transactional
    public AuthResponse verifyRegistration(VerifyRegistrationRequest req) {
        PendingRegistration pending = pendingRegistrationRepository.findById(req.verificationId())
                .orElseThrow(() -> new ApiException("Registration verification request not found", HttpStatus.NOT_FOUND));
        if (pending.getExpiresAt().isBefore(Instant.now())) {
            throw new ApiException("Verification code expired. Start registration again", HttpStatus.BAD_REQUEST);
        }
        if (!passwordEncoder.matches(req.code(), pending.getCodeHash())) {
            throw new ApiException("Incorrect verification code", HttpStatus.BAD_REQUEST);
        }
        if (userRepository.existsByEmail(pending.getEmail()) || userRepository.existsByPhone(pending.getPhone())) {
            throw new ApiException("This email or phone number is already registered", HttpStatus.CONFLICT);
        }
        User user = User.builder()
                .name(pending.getName()).email(pending.getEmail()).phone(pending.getPhone())
                .password(pending.getPasswordHash()).role(Role.CUSTOMER).build();
        userRepository.save(user);
        pendingRegistrationRepository.delete(pending);
        return buildResponse(user);
    }

    public AuthResponse login(LoginRequest req) {
        User user = findByIdentifier(req.identifier());
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(user.getEmail(), req.password()));
        return buildResponse(user);
    }

    @Transactional
    public ForgotPasswordResponse forgotPassword(ForgotPasswordRequest req) {
        User user = findByIdentifier(req.identifier());
        String code = generateCode();
        PasswordResetCode resetCode = PasswordResetCode.builder()
                .user(user)
                .codeHash(passwordEncoder.encode(code))
                .expiresAt(Instant.now().plus(10, ChronoUnit.MINUTES))
                .build();
        passwordResetCodeRepository.save(resetCode);

        String channel = req.identifier().contains("@") ? "email" : "phone number";
        return new ForgotPasswordResponse(
                "A 6-digit verification code was generated for your registered " + channel + ".",
                demoOtpEnabled ? code : null
        );
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest req) {
        User user = findByIdentifier(req.identifier());
        PasswordResetCode resetCode = passwordResetCodeRepository
                .findTopByUserIdAndUsedFalseOrderByCreatedAtDesc(user.getId())
                .orElseThrow(() -> new ApiException("Request a new verification code", HttpStatus.BAD_REQUEST));
        if (resetCode.getExpiresAt().isBefore(Instant.now())) {
            throw new ApiException("Verification code expired. Request a new code", HttpStatus.BAD_REQUEST);
        }
        if (!passwordEncoder.matches(req.code(), resetCode.getCodeHash())) {
            throw new ApiException("Incorrect verification code", HttpStatus.BAD_REQUEST);
        }
        user.setPassword(passwordEncoder.encode(req.newPassword()));
        resetCode.setUsed(true);
        userRepository.save(user);
        passwordResetCodeRepository.save(resetCode);
    }

    private User findByIdentifier(String identifier) {
        String value = identifier.trim().toLowerCase();
        return (value.contains("@") ? userRepository.findByEmail(value) : userRepository.findByPhone(value))
                .orElseThrow(() -> new ApiException("No account found for this email or phone number", HttpStatus.NOT_FOUND));
    }

    private String generateCode() {
        return String.format("%06d", secureRandom.nextInt(1_000_000));
    }

    private AuthResponse buildResponse(User user) {
        String token = jwtService.generateToken(user.getEmail(), Map.of("role", user.getRole().name(), "uid", user.getId()));
        return new AuthResponse(token, user.getId(), user.getName(), user.getEmail(), user.getRole());
    }
}
