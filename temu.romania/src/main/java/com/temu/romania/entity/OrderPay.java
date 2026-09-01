package com.temu.romania.entity;

public class OrderPay {
    private String paymentMethod;

    public OrderPay() {
    }

    public OrderPay(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }
}

