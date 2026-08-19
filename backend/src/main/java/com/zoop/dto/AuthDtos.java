package com.zoop.dto;

import com.zoop.entity.Role;
import com.zoop.entity.VerificationChannel;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record RegisterRequest(
            @NotBlank @Size(min = 2, max = 80) String name,
            @Email @NotBlank
            @Pattern(regexp = "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$", message = "Enter a valid email address")
            String email,
            @NotBlank @Size(min = 8, max = 72, message = "Password must be 8 to 72 characters") String password,
            @NotBlank @Pattern(regexp = "^[6-9][0-9]{9}$", message = "Enter a valid 10-digit Indian phone number") String phone,
            @NotNull VerificationChannel channel
    ) {}

    public record StartRegistrationResponse(
            Long verificationId,
            String message,
            String demoCode,
            boolean delivered
    ) {}

    public record VerifyRegistrationRequest(
            @NotNull Long verificationId,
            @NotBlank @Pattern(regexp = "^[0-9]{6}$", message = "Enter the 6-digit verification code") String code
    ) {}

    public record LoginRequest(
            @NotBlank String identifier,
            @NotBlank String password
    ) {}

    public record ForgotPasswordRequest(@NotBlank String identifier) {}

    public record ForgotPasswordResponse(String message, String demoCode) {}

    public record ResetPasswordRequest(
            @NotBlank String identifier,
            @NotBlank @Pattern(regexp = "^[0-9]{6}$", message = "Enter the 6-digit verification code") String code,
            @NotBlank @Size(min = 8, max = 72, message = "Password must be 8 to 72 characters") String newPassword
    ) {}

    public record AuthResponse(
            String token,
            Long userId,
            String name,
            String email,
            Role role
    ) {}
}
