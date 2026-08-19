package com.zoop.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class OtpDeliveryService {
    private final JavaMailSender mailSender;

    @Value("${app.auth.smtp-enabled:false}")
    private boolean smtpEnabled;

    @Value("${spring.mail.username:}")
    private String fromAddress;

    public boolean sendRegistrationEmail(String email, String code) {
        if (!smtpEnabled || fromAddress == null || fromAddress.isBlank()) return false;
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromAddress);
            message.setTo(email);
            message.setSubject("Your Zoop verification code");
            message.setText("Your Zoop account verification code is " + code
                    + ". It expires in 10 minutes. Do not share this code.");
            mailSender.send(message);
            return true;
        } catch (MailException ex) {
            return false;
        }
    }
}
