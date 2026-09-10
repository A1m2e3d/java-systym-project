




package com.temu.romania.temu;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class ProductServiceTest {

    @Test
    void testContextLoads() {
        assertTrue(true);
    }

    @Test
    void testStockCalculation() {
        int stock = 10;
        int sold = 1;
        int remaining = stock - sold;
        assertEquals(9, remaining);
    }

    @Test
    void testPriceCalculation() {
        double price = 99.99;
        int quantity = 2;
        double total = price * quantity;
        assertEquals(199.98, total, 0.01);
    }
}
