package com.temu.romania.controller;

import com.temu.romania.entity.CartItem;
import com.temu.romania.repository.CartItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "*")
public class CartController {

    @Autowired
    private CartItemRepository cartRepository;

    // 1. جلب محتويات السلة الخاصة بالعميل باستخدام الـ clientId الفعلي
    @GetMapping("/{clientId}")
    public ResponseEntity<List<CartItem>> getCart(@PathVariable String clientId) {
        List<CartItem> items = cartRepository.findByClientId(clientId);
        return ResponseEntity.ok(items);
    }

    // 2. إضافة منتج إلى السلة
    @PostMapping("/add")
    public ResponseEntity<CartItem> addToCart(@RequestBody CartItem cartItem) {
        CartItem savedItem = cartRepository.save(cartItem);
        return ResponseEntity.ok(savedItem);
    }

    // 3. حذف عنصر معين من السلة بواسطة الـ ID الخاص به
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> removeFromCart(@PathVariable Long id) {
        if (cartRepository.existsById(id)) {
            cartRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }

    // 4. إفراغ السلة بالكامل للعميل باستخدام الـ clientId الفعلي
    @DeleteMapping("/clear/{clientId}")
    public ResponseEntity<Void> clearCart(@PathVariable String clientId) {
        cartRepository.deleteByClientId(clientId);
        return ResponseEntity.ok().build();
    }
}