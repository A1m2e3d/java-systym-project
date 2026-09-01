package com.temu.romania.repository;

import com.temu.romania.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {

    List<CartItem> findByClientId(String clientId);

    @Transactional
    @Modifying
    void deleteByClientId(String clientId);
}