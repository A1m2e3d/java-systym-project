package com.temu.romania.repository;


import com.temu.romania.entity.Updet;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

    public interface UpdetRepository extends JpaRepository<Updet, Long> {
        List<Updet> findByEmail(String email);
    }
