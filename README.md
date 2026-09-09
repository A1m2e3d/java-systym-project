# Java System Project - Final Presentation

# 🛒 Temu Romania - E-commerce Platform

Full-stack E-commerce platform inspired by Temu, built with Java Spring Boot & React. Integrated with Hertwill API - 1000+ products automated.

Live Branch: https://github.com/A1m2e3d/java-systym-project/tree/development

## Demo
Home | Product | Cart
(Add screenshot here)

## Features
- Hertwill API - 1000+ products auto-synced
- Shopping Cart
- Stock Management
- Variants - Colors, Sizes
- Loyalty Points Discount
- Spring Security + BCrypt
- SMTP Email Service
- Role-based Access Admin/Customer

## Tech Stack
- Backend: Java 17, Spring Boot 3, Spring Security, Spring Data JPA, MySQL, Maven
- Frontend: React 18, Axios
- API: Hertwill API
- Tools: Git, GitHub, Postman, IntelliJ

## How to Run

1. Clone:
git clone https://github.com/A1m2e3d/java-systym-project.git
cd java-systym-project
git checkout development

2. Backend:
Edit src/main/resources/application.properties
spring.datasource.url=jdbc:mysql://localhost:3306/temu_romania
spring.datasource.username=root
spring.datasource.password=your_password
./mvnw spring-boot:run

3. Frontend:
cd frontend
npm install
npm start

## API Endpoints
GET /api/products - Get all products
POST /api/auth/register - Register
POST /api/auth/login - Login
GET /api/cart/{userId} - Get cart
POST /api/cart/add - Add to cart
POST /api/orders - Create order

## Author
Ahmed Al-Hassani - Java Developer
Timisoara, Romania
Email: hassaniahmed9090@gmail.com
GitHub: A1m2e3d

License MIT
