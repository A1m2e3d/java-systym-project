package com.temu.romania.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendWelcomeEmail(String toEmail, String customerName) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(toEmail);
        message.setSubject("Bun venit la Viva Romania! 🎉 Înregistrarea a reușit cu succes");
        message.setText("Bun venit " + customerName + ",\n\n" +
                "Ne bucurăm foarte mult că te-ai alăturat familiei Viva Romania! Dorim să te informăm că contul tău a fost înregistrat cu succes.\n\n" +
                "Sperăm să ai o experiență de cumpărături minunată, plină de reduceri grozave pe care le-am pregătit special pentru tine.\n\n" +
                "Îți mulțumim că ne-ai ales,\n" +
                "Echipa Viva Romania 🇷🇴");

        mailSender.send(message);
    }
}