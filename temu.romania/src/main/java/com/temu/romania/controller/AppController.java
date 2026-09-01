package com.temu.romania.controller;

import com.temu.romania.entity.User;
import com.temu.romania.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class AppController {

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/user/profile/{email}")
    public ResponseEntity<?> getUserProfile(@PathVariable String email) {
        User user = userRepository.findByEmail(email);
        if (user != null) {
            return ResponseEntity.ok(user);
        }
        return ResponseEntity.badRequest().body("Utilizatorul nu a fost găsit.");
    }

    @PostMapping("/user/update-password-secure")
    public ResponseEntity<String> updatePasswordSecure(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String newPassword = request.get("password");

        User user = userRepository.findByEmail(email);
        if (user != null) {
            user.setPassword(newPassword);
            userRepository.save(user);
            return ResponseEntity.ok("Parola a fost actualizată cu succes!");
        }
        return ResponseEntity.badRequest().body("Erore: Utilizatorul nu există.");
    }

    @GetMapping("/store/orders/{email}")
    public ResponseEntity<?> getUserOrders(@PathVariable String email) {
        List<Map<String, Object>> orders = List.of(
                Map.of("id", "1024", "status", "În curs de livrare (Curier Sameday)", "total", "250 RON"),
                Map.of("id", "1012", "status", "Livrată cu succes", "total", "89 RON")
        );
        return ResponseEntity.ok(orders);
    }

    @PostMapping("/store/address/update")
    public ResponseEntity<String> updateAddress(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String newAddress = request.get("address");

        User user = userRepository.findByEmail(email);
        if (user != null) {
            user.setAddress(newAddress);
            userRepository.save(user);
            return ResponseEntity.ok("Adresa a fost actualizată cu succes în baza de date!");
        }
        return ResponseEntity.badRequest().body("Erore: Utilizatorul nu a fost găsit.");
    }

    @GetMapping("/store/vouchers/{email}")
    public ResponseEntity<?> getUserVouchers(@PathVariable String email) {
        double totalSpent = 250.0;

        if (totalSpent >= 250.0) {
            Map<String, Object> reward = Map.of(
                    "eligible", true,
                    "discountPercent", 30,
                    "code", "VIVA30OFF",
                    "message", "Felicitări! Ai acumulat cumpărături de cel puțin 250 RON. Ai un discount de 30% disponibil pentru următoarea ta achiziție!"
            );
            return ResponseEntity.ok(reward);
        } else {
            Map<String, Object> reward = Map.of(
                    "eligible", false,
                    "message", "Pentru a debloca reducerea de 30% la următoarea comandă, este necesar să efectuați cumpărături de cel puțin 250 RON."
            );
            return ResponseEntity.ok(reward);
        }
    }
}