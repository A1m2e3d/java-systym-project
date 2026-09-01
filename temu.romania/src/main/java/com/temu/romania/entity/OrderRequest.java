package com.temu.romania.entity;

public class OrderRequest {
    private Long productId;
    private int quantity;
    private boolean sharedWithFriends;
    private String paymentMethod;
    private double totalPrice;
    private String status;

    public Long getProductId() {
        return productId;
    }

    public void setProductId(Long productId) {
        this.productId = productId;
    }

    public int getQuantity() {
        return quantity;
    }

    public void setQuantity(int quantity) {
        this.quantity = quantity;
    }

    public boolean isSharedWithFriends() {
        return sharedWithFriends;
    }

    public void setSharedWithFriends(boolean sharedWithFriends) {
        this.sharedWithFriends = sharedWithFriends;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public double getTotalPrice() {
        return totalPrice;
    }

    public void setTotalPrice(double totalPrice) {
        this.totalPrice = totalPrice;
    }

    public String status() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getStatus() {
        return status;
    }
    }
