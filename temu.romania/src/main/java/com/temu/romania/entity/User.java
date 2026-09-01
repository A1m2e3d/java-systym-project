package com.temu.romania.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "username")
    private String name;

    @Email(message = "Eroare: Adresa de e-mail nu este validă")
    @NotBlank(message = "Eroare: Email-ul nu poate fi gol")
    private String email;

    @Size(min = 8, message = "Eroare: Parola trebuie să aibă cel puțin 8 caractere")
    @NotBlank(message = "Eroare: Parola nu poate fi golă")
    private String password;

    private String city;
    private String address;
    private String phone;

    public User() {}

    public User(String name, String email, String password, String city, String address, String phone) {
        this.name = name;
        this.email = email;
        this.password = password;
        this.city = city;
        this.address = address;
        this.phone = phone;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
}