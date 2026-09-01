package com.temu.romania.controller;

import com.temu.romania.entity.PasswordResetRequest;
import com.temu.romania.entity.Product;
import com.temu.romania.service.StoreService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api")
public class StoreController {

    @Autowired
    private StoreService storeService;

    @GetMapping("/fetch-products")
    public String fetchProductsFromApi() {
        try {
            storeService.fetchAndSaveProductsFromHertwill();
            return "Products and images fetched and saved successfully!";
        } catch (Exception e) {
            e.printStackTrace();
            return "An error occurred while fetching products: " + e.getMessage();
        }
    }

    @GetMapping("/products")
    public List<Product> getAllProducts() {
        try {
            storeService.fetchAndSaveProductsFromHertwill();
        } catch (Exception e) {
            e.printStackTrace();
        }
        return storeService.getAllProducts();
    }

    @PostMapping("/products")
    public Product addProduct(@RequestBody Product product) {
        return storeService.addProduct(product);
    }

    @PutMapping("/products/{id}")
    public Product updateProduct(@PathVariable Long id, @RequestBody Product productDetails) {
        return storeService.updateProduct(id, productDetails);
    }

    @DeleteMapping("/products/{id}")
    public String deleteProduct(@PathVariable Long id) {
        storeService.deleteProduct(id);
        return "Product deleted successfully with id: " + id;
    }

    @PostMapping("/order/checkout")
    public String createOrderAndGenerateTracking() {
        try {
            String trackingCode = generateTrackingCode();
            return "Order placed successfully! Your tracking code is: " + trackingCode;
        } catch (Exception e) {
            e.printStackTrace();
            return "Error processing order: " + e.getMessage();
        }
    }

    // --- الإضافة الجديدة الخاصة بتحديث كلمة السر ---
    @PutMapping("/auth/update-password")
    public String updatePassword(@RequestBody PasswordResetRequest request) {
        try {
            boolean isUpdated = storeService.updatePassword(request.getEmail(), request.getNewPassword());
            if (isUpdated) {
                return "Parola a fost actualizată cu succes!";
            } else {
                return "Eroare: Utilizatorul nu a fost găsit.";
            }
        } catch (Exception e) {
            e.printStackTrace();
            return "Eroare la actualizarea parolei: " + e.getMessage();
        }
    }
    // ------------------------------------------

    private String generateTrackingCode() {
        String uniqueID = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        return "TRK-" + uniqueID;
    }
}