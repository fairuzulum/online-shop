package com.onlineshop.service.impl;

import com.onlineshop.exception.InsufficientStockException;
import com.onlineshop.exception.ResourceNotFoundException;
import com.onlineshop.model.Cart;
import com.onlineshop.model.CartItem;
import com.onlineshop.model.Order;
import com.onlineshop.model.Product;
import com.onlineshop.model.User;
import com.onlineshop.repository.CartRepository;
import com.onlineshop.repository.OrderRepository;
import com.onlineshop.repository.ProductRepository;
import com.onlineshop.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceImplTest {

    @Mock
    private CartRepository cartRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private UserRepository userRepository;

    private OrderServiceImpl orderService;

    @BeforeEach
    void setUp() {
        orderService = new OrderServiceImpl(
                cartRepository,
                productRepository,
                orderRepository,
                userRepository
        );
    }

    @Test
    void checkoutWithSufficientStockCreatesOrderAndDecrementsStock() {
        User user = User.builder().id(7L).email("customer@example.com").build();
        Product cartProduct = Product.builder().id(11L).name("Mug").build();
        CartItem cartItem = CartItem.builder().product(cartProduct).quantity(2).build();
        Cart cart = Cart.builder().id(3L).items(new ArrayList<>(List.of(cartItem))).build();
        Product product = Product.builder()
                .id(11L)
                .name("Mug")
                .price(new BigDecimal("12.50"))
                .stock(5)
                .build();

        when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        when(cartRepository.findByUserId(user.getId())).thenReturn(Optional.of(cart));
        when(productRepository.findByIdForCheckout(product.getId())).thenReturn(Optional.of(product));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> {
            Order order = invocation.getArgument(0);
            order.setStatus(Order.OrderStatus.PENDING);
            return order;
        });

        var response = orderService.checkout(user.getEmail());

        assertEquals(3, product.getStock());
        assertEquals(new BigDecimal("25.00"), response.getTotalAmount());
        assertEquals(1, response.getItems().size());
        assertEquals("Mug", response.getItems().get(0).getProductName());
        assertEquals(0, cart.getItems().size());
        verify(productRepository).save(product);
        verify(orderRepository).save(any(Order.class));
        verify(cartRepository).save(cart);
    }

    @Test
    void checkoutWithInsufficientStockThrowsWithoutSavingOrder() {
        User user = User.builder().id(7L).email("customer@example.com").build();
        Product cartProduct = Product.builder().id(11L).name("Mug").build();
        CartItem cartItem = CartItem.builder().product(cartProduct).quantity(3).build();
        Cart cart = Cart.builder().id(3L).items(new ArrayList<>(List.of(cartItem))).build();
        Product product = Product.builder()
                .id(11L)
                .name("Mug")
                .price(new BigDecimal("12.50"))
                .stock(2)
                .build();

        when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        when(cartRepository.findByUserId(user.getId())).thenReturn(Optional.of(cart));
        when(productRepository.findByIdForCheckout(product.getId())).thenReturn(Optional.of(product));

        assertThrows(InsufficientStockException.class, () -> orderService.checkout(user.getEmail()));

        verify(productRepository, never()).save(any(Product.class));
        verify(orderRepository, never()).save(any(Order.class));
        verify(cartRepository, never()).save(any(Cart.class));
    }

    @Test
    void checkoutWithEmptyCartThrowsWithoutCreatingOrder() {
        User user = User.builder().id(7L).email("customer@example.com").build();
        Cart cart = Cart.builder().id(3L).items(new ArrayList<>()).build();

        when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        when(cartRepository.findByUserId(user.getId())).thenReturn(Optional.of(cart));

        assertThrows(ResourceNotFoundException.class, () -> orderService.checkout(user.getEmail()));

        verify(productRepository, never()).findByIdForCheckout(any());
        verify(orderRepository, never()).save(any(Order.class));
    }
}
