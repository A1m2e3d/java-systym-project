package com.temu.romania.controller;

import com.temu.romania.entity.User;
import com.temu.romania.repository.UserRepository;
import com.temu.romania.service.EmailService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/user")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailService emailService;

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody User newUser, BindingResult bindingResult) {
        if (bindingResult.hasErrors()) {
            String errorMessage = bindingResult.getFieldErrors().get(0).getDefaultMessage();
            return ResponseEntity.badRequest().body(errorMessage);
        }

        User existingUser = userRepository.findByEmail(newUser.getEmail());
        if (existingUser != null) {
            return ResponseEntity.badRequest().body("Erore: Acest e-mail este deja folosit!");
        }

        // حفظ المستخدم الجديد في قاعدة البيانات
        User savedUser = userRepository.save(newUser);

        // إرسال إيميل الترحيب باللغة الرومانية تلقائياً
        try {
            emailService.sendWelcomeEmail(savedUser.getEmail(), savedUser.getName());
        } catch (Exception e) {
            e.printStackTrace();
        }

        return ResponseEntity.ok("Înregistrare reușită! Un e-mail de bun venit a fost trimis.");
    }
}