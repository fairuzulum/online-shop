package com.onlineshop.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.onlineshop.model.Order;
import com.onlineshop.model.Payment;
import com.onlineshop.repository.OrderRepository;
import com.onlineshop.repository.PaymentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.client.RestTemplate;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PaymentServiceImplTest {

    private static final String SERVER_KEY = "test-server-key";
    private static final String ORDER_ID = "ORDER-123";
    private static final String STATUS_CODE = "200";
    private static final String GROSS_AMOUNT = "25000.00";

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private RestTemplate restTemplate;

    private PaymentServiceImpl paymentService;
    private Order order;
    private Payment payment;

    @BeforeEach
    void setUp() {
        paymentService = new PaymentServiceImpl(
                orderRepository,
                paymentRepository,
                restTemplate,
                new ObjectMapper()
        );
        ReflectionTestUtils.setField(paymentService, "serverKey", SERVER_KEY);

        order = Order.builder()
                .id(42L)
                .midtransOrderId(ORDER_ID)
                .status(Order.OrderStatus.PENDING)
                .build();
        payment = Payment.builder()
                .order(order)
                .status(Payment.PaymentStatus.PENDING)
                .build();
    }

    @Test
    void validSignatureProcessesSettlementNotification() {
        stubPaymentLookup();
        paymentService.handleNotification(notification(signatureFor(ORDER_ID)));

        assertEquals(Payment.PaymentStatus.SETTLEMENT, payment.getStatus());
        assertEquals(Order.OrderStatus.PAID, order.getStatus());
        verify(paymentRepository).save(payment);
        verify(orderRepository).save(order);
    }

    @Test
    void invalidSignatureThrowsAndDoesNotLoadOrder() {
        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> paymentService.handleNotification(notification("invalid-signature"))
        );

        assertEquals(SecurityException.class, exception.getCause().getClass());
        verify(orderRepository, never()).findByMidtransOrderId(ORDER_ID);
        verify(paymentRepository, never()).save(payment);
    }

    @Test
    void duplicateSettlementNotificationDoesNotSaveAgain() {
        stubPaymentLookup();
        payment.setStatus(Payment.PaymentStatus.SETTLEMENT);

        paymentService.handleNotification(notification(signatureFor(ORDER_ID)));

        verify(paymentRepository, never()).save(payment);
        verify(orderRepository, never()).save(order);
    }

    private String notification(String signature) {
        return """
                {
                  "order_id": "%s",
                  "transaction_status": "settlement",
                  "signature_key": "%s",
                  "status_code": "%s",
                  "gross_amount": "%s",
                  "transaction_id": "txn-123",
                  "payment_type": "bank_transfer"
                }
                """.formatted(ORDER_ID, signature, STATUS_CODE, GROSS_AMOUNT);
    }

    private void stubPaymentLookup() {
        when(orderRepository.findByMidtransOrderId(ORDER_ID)).thenReturn(Optional.of(order));
        when(paymentRepository.findByOrderId(order.getId())).thenReturn(Optional.of(payment));
    }

    private String signatureFor(String orderId) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-512")
                    .digest((orderId + STATUS_CODE + GROSS_AMOUNT + SERVER_KEY)
                            .getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (Exception exception) {
            throw new IllegalStateException(exception);
        }
    }
}
