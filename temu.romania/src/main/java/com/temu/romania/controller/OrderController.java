package com.temu.romania.controller;

import com.temu.romania.entity.OrderRequest;
import com.temu.romania.repository.CartItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    @Autowired
    private CartItemRepository cartitemRepository;

    @PostMapping("/checkout/{clientId}")
    public ResponseEntity<?> checkout(@PathVariable String clientId, @RequestBody OrderRequest request) {
        try {
            String paymentMethod = request.getPaymentMethod();

            if (paymentMethod == null || paymentMethod.isEmpty()) {
                return ResponseEntity.badRequest().body("Payment method is missing.");
            }

            cartitemRepository.deleteByClientId(clientId);

            Map<String, Object> response = Map.of(
                    "id", System.currentTimeMillis() % 100000,
                    "status", "SUCCESS",
                    "paymentMethod", paymentMethod
            );

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("An error occurred while processing the order.");
        }
    }
}