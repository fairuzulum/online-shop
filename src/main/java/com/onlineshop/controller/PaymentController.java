package com.onlineshop.controller;

import com.onlineshop.dto.response.ApiResponse;
import com.onlineshop.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/{orderId}/pay")
    public ResponseEntity<ApiResponse<String>> pay(
            Authentication authentication,
            @PathVariable Long orderId,
            @RequestParam(required = false) String returnOrigin
    ) {
        String redirectUrl = paymentService.createSnapTransaction(orderId, authentication.getName(), returnOrigin);
        return ResponseEntity.ok(ApiResponse.success("Snap transaction created", redirectUrl));
    }

    @PostMapping("/{orderId}/simulate")
    public ResponseEntity<ApiResponse<String>> simulate(Authentication authentication, @PathVariable Long orderId) {
        paymentService.simulatePayment(orderId, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Payment simulated", "Payment simulated"));
    }

    @PostMapping("/notification")
    public ResponseEntity<String> notification(@RequestBody String payload) {
        paymentService.handleNotification(payload);
        return ResponseEntity.ok("OK");
    }

    @GetMapping("/config")
    public ResponseEntity<ApiResponse<Map<String, Object>>> config() {
        Map<String, Object> data = Map.<String, Object>of(
                "enabled", paymentService.isPaymentConfigured(),
                "provider", "midtrans-sandbox",
                "demoMode", paymentService.isDemoPaymentEnabled()
        );
        return ResponseEntity.ok(ApiResponse.success("Payment config retrieved", data));
    }
}
