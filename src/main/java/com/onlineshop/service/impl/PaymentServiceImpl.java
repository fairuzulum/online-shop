package com.onlineshop.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.onlineshop.exception.InvalidPaymentStateException;
import com.onlineshop.exception.ResourceNotFoundException;
import com.onlineshop.model.Order;
import com.onlineshop.model.Payment;
import com.onlineshop.repository.OrderRepository;
import com.onlineshop.repository.PaymentRepository;
import com.onlineshop.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {

    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${midtrans.server-key}")
    private String serverKey;

    @Value("${midtrans.snap-url}")
    private String snapUrl;

    @Value("${app.public-origins:}")
    private String publicOrigins;

    @Value("${app.demo-payment-enabled:false}")
    private boolean demoPaymentEnabled;

    @Override
    public String createSnapTransaction(Long orderId, String userEmail, String requestedOrigin) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        if (!order.getUser().getEmail().equals(userEmail)) {
            throw new ResourceNotFoundException("Order not found: " + orderId);
        }

        Map<String, Object> transactionDetails = new HashMap<>();
        transactionDetails.put("order_id", order.getMidtransOrderId());
        transactionDetails.put("gross_amount", order.getTotalAmount().intValue());

        Map<String, Object> customerDetails = new HashMap<>();
        customerDetails.put("email", order.getUser().getEmail());
        customerDetails.put("first_name", order.getUser().getName());

        Map<String, Object> body = new HashMap<>();
        body.put("transaction_details", transactionDetails);
        body.put("customer_details", customerDetails);
        String returnOrigin = resolveReturnOrigin(requestedOrigin);
        if (returnOrigin != null) {
            Map<String, Object> callbacks = new HashMap<>();
            callbacks.put("finish", returnOrigin + "/orders/" + order.getId());
            body.put("callbacks", callbacks);
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        String auth = Base64.getEncoder().encodeToString((serverKey + ":").getBytes());
        headers.set("Authorization", "Basic " + auth);

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);

        JsonNode response = restTemplate.postForObject(snapUrl, request, JsonNode.class);

        // Simpan record Payment dengan status PENDING
        Payment payment = Payment.builder()
                .order(order)
                .status(Payment.PaymentStatus.PENDING)
                .build();
        paymentRepository.save(payment);

        return response.get("redirect_url").asText();
    }

    @Override
    public boolean isPaymentConfigured() {
        return serverKey != null && !serverKey.isBlank();
    }

    @Override
    public boolean isDemoPaymentEnabled() {
        return demoPaymentEnabled;
    }

    @Override
    @Transactional
    public void simulatePayment(Long orderId, String userEmail) {
        if (!demoPaymentEnabled) {
            throw new InvalidPaymentStateException("Simulasi pembayaran tidak diaktifkan");
        }
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));
        if (!order.getUser().getEmail().equals(userEmail)) {
            throw new ResourceNotFoundException("Order not found: " + orderId);
        }
        if (order.getStatus() == Order.OrderStatus.PAID) {
            return;
        }
        if (order.getStatus() != Order.OrderStatus.PENDING) {
            throw new InvalidPaymentStateException(
                    "Hanya pesanan PENDING yang bisa disimulasikan, status saat ini: " + order.getStatus());
        }

        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseGet(() -> Payment.builder()
                        .order(order)
                        .status(Payment.PaymentStatus.PENDING)
                        .build());
        payment.setStatus(Payment.PaymentStatus.SETTLEMENT);
        payment.setPaidAt(LocalDateTime.now());
        payment.setPaymentMethod("demo-simulation");
        payment.setMidtransTransactionId("DEMO-" + orderId + "-" + System.currentTimeMillis());
        paymentRepository.save(payment);

        order.setStatus(Order.OrderStatus.PAID);
        orderRepository.save(order);
    }

    @Override
    @Transactional
    public void handleNotification(String payload) {
        try {
            JsonNode notification = objectMapper.readTree(payload);

            String midtransOrderId = notification.get("order_id").asText();
            String transactionStatus = notification.get("transaction_status").asText();
            String signatureKey = notification.get("signature_key").asText();
            String statusCode = notification.get("status_code").asText();
            String grossAmount = notification.get("gross_amount").asText();

            // Verifikasi signature — WAJIB, biar yakin notif ini beneran dari Midtrans
            String expectedSignature = sha512(midtransOrderId + statusCode + grossAmount + serverKey);
            if (!expectedSignature.equals(signatureKey)) {
                throw new SecurityException("Invalid signature, possible fraud notification");
            }

            Order order = orderRepository.findByMidtransOrderId(midtransOrderId)
                    .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + midtransOrderId));

            Payment payment = paymentRepository.findByOrderId(order.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Payment not found for order: " + midtransOrderId));

            if (payment.getStatus() == Payment.PaymentStatus.SETTLEMENT) {
                return;
            }

            switch (transactionStatus) {
                case "settlement", "capture" -> {
                    payment.setStatus(Payment.PaymentStatus.SETTLEMENT);
                    payment.setPaidAt(java.time.LocalDateTime.now());
                    order.setStatus(Order.OrderStatus.PAID);
                }
                case "expire" -> {
                    payment.setStatus(Payment.PaymentStatus.EXPIRED);
                    order.setStatus(Order.OrderStatus.CANCELLED);
                }
                case "deny", "cancel" -> {
                    payment.setStatus(Payment.PaymentStatus.FAILED);
                    order.setStatus(Order.OrderStatus.FAILED);
                }
                default -> {
                    // pending atau status lain, gak perlu diapa-apain
                }
            }

            String transactionId = notification.has("transaction_id") ? notification.get("transaction_id").asText() : null;
            payment.setMidtransTransactionId(transactionId);

            String paymentType = notification.has("payment_type") ? notification.get("payment_type").asText() : null;
            payment.setPaymentMethod(paymentType);

            paymentRepository.save(payment);
            orderRepository.save(order);

        } catch (Exception e) {
            throw new RuntimeException("Failed to process notification: " + e.getMessage(), e);
        }
    }

    private String sha512(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-512");
            byte[] hash = digest.digest(input.getBytes());
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate signature", e);
        }
    }

    private String resolveReturnOrigin(String requestedOrigin) {
        if (publicOrigins == null || publicOrigins.isBlank()) {
            return null;
        }
        List<String> allowed = Arrays.stream(publicOrigins.split(","))
                .map(String::trim)
                .filter(origin -> !origin.isEmpty())
                .map(origin -> origin.replaceAll("/+$", ""))
                .toList();
        if (allowed.isEmpty()) {
            return null;
        }
        if (requestedOrigin != null && !requestedOrigin.isBlank()) {
            String normalized = requestedOrigin.trim().replaceAll("/+$", "");
            if (allowed.contains(normalized)) {
                return normalized;
            }
        }
        return allowed.get(0);
    }
}
