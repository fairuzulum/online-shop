package com.onlineshop.service;

public interface PaymentService {
    String createSnapTransaction(Long orderId, String userEmail, String requestedOrigin);
    void handleNotification(String payload);
    boolean isPaymentConfigured();
    boolean isDemoPaymentEnabled();
    void simulatePayment(Long orderId, String userEmail);
}
