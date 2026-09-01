package com.temu.romania.controller;


import com.temu.romania.entity.Updet;
import com.temu.romania.repository.UpdetRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

        import java.util.List;

@RestController
@RequestMapping("/api/updet")
@CrossOrigin(origins = "*") // للسماح بالاتصال من الواجهة الأمامية
public class UpdetController {

    @Autowired
    private UpdetRepository updetRepository;

    // حفظ طلب استرجاع جديد في قاعدة البيانات
    @PostMapping("/return/add")
    public ResponseEntity<?> addReturnRequest(@RequestBody Updet request) {
        if (request.getEmail() == null || request.getOrderId() == null || request.getReason() == null) {
            return ResponseEntity.badRequest().body("Date incomplete!");
        }

        request.setStatus("În procesare");
        updetRepository.save(request); // الحفظ الحقيقي في قاعدة البيانات

        return ResponseEntity.ok("Cererea de retur a fost înregistrată cu succes în baza de date!");
    }

    // جلب قائمة الاسترجاعات الخاصة بالمستخدم عبر الإيميل
    @GetMapping("/returns/{email}")
    public ResponseEntity<List<Updet>> getUserReturns(@PathVariable String email) {
        List<Updet> returnsList = updetRepository.findByEmail(email);
        return ResponseEntity.ok(returnsList);
    }
}