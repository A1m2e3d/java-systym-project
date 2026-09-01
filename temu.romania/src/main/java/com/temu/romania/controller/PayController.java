package com.temu.romania.controller;

import com.temu.romania.entity.OrderPay;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;
import java.util.ArrayList;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api")
public class PayController {

    @PostMapping("/pay-and-checkout")
    public ResponseEntity<String> processPaymentAndCheckout(@RequestBody OrderPay orderPay) {
        try {
            String method = orderPay.getPaymentMethod();

            if (method == null || (!method.equalsIgnoreCase("cash") && !method.equalsIgnoreCase("card") && !method.equalsIgnoreCase("card-saved"))) {
                return ResponseEntity.badRequest().body("Invalid payment method! Please choose a valid payment option.");
            }

            String trackingCode = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
            String fullTrackingCode = "TRK-" + trackingCode;

            return ResponseEntity.ok("Order placed successfully using " + method + "! Your tracking code is: " + fullTrackingCode);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Error processing payment: " + e.getMessage());
        }
    }

    // الميثود المضافة لحل مشكلة الخطأ 404 عند جلب البطاقات المرتبطة بالإيميل تحت مسار المتجر
    @GetMapping("/store/cards/{email}")
    public ResponseEntity<?> getStoreCardsByEmail(@PathVariable String email) {
        // يمكنك لاحقاً ربطها بـ Service لجلب البطاقات الحقيقية من قاعدة البيانات
        return ResponseEntity.ok(new ArrayList<>());
    }

}