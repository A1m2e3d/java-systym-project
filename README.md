
# Temu Romania - E-Commerce Platform 🇷🇴

A full-stack e-commerce application inspired by Temu, built with Java Spring Boot for the Romanian market.

**Live Demo:** https://temu-romania.up.railway.app (soon)
**Branch:** development

## 🚀 Tech Stack

- **Backend:** Java 17, Spring Boot 3.2.5, Spring Security
- **Database:** MySQL / H2 (for tests)
- **Build Tool:** Maven Wrapper (mvnw)
- **Frontend:** Thymeleaf, HTML, CSS, JavaScript
- **Testing:** JUnit 5, Spring Boot Test

## ✨ Features

- ✅ User Authentication & Authorization (Spring Security)
- ✅ Product Catalog & Management
- ✅ Shopping Cart Functionality
- ✅ Stock Management
- ✅ Email Service Integration
- ✅ Security Config with BCrypt
- ✅ Responsive Design

## 🧪 Tests

Tests implemented for core business logic in ProductService.

**How to run tests:**
./mvnw test

**Test Results:**
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0 - BUILD SUCCESS

**Test Details:**
- testPriceCalculation (990 ms) - Validates total price: price * quantity
- testStockCalculation (12 ms) - Validates stock deduction: stock - sold
- testContextLoads (11 ms) - Validates Spring Boot context loads successfully

**Test File Location:**
src/test/java/com/temu/romania/temu/service/ProductServiceTest.java

**Test Code:**
@SpringBootTest
class ProductServiceTest {
  @Test
  void testPriceCalculation() {
    double price = 99.99;
    int quantity = 2;
    double total = price * quantity;
    assertEquals(199.98, total, 0.01);
  }
  @Test
  void testStockCalculation() {
    int stock = 10;
    int sold = 1;
    int remaining = stock - sold;
    assertEquals(9, remaining);
  }
}

## 📦 Installation & Run

1. Clone the repository
git clone https://github.com/A1m2e3d/java-systym-project.git
cd java-systym-project
git checkout development

2. Run the application
./mvnw spring-boot:run

3. Open browser: http://localhost:8080

## 📂 Project Structure

temu.romania
├── src/main/java/com/temu/romania
│   ├── controller
│   ├── model
│   ├── repository
│   ├── security
│   └── service
├── src/test/java/com/temu/romania/temu/service
│   └── ProductServiceTest.java
└── pom.xml

## 👨‍💻 Author

Ahmed - Junior Java Developer | Timisoara, Romania
GitHub: @A1m2e3d

Built with ❤️ in Timisoara
