package com.onlineshop.config;

import com.onlineshop.model.User;
import com.onlineshop.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.demo-admin-enabled:false}")
    private boolean demoAdminEnabled;

    @Override
    public void run(String... args) {
        if (!userRepository.existsByEmail("admin@shop.com")) {
            User admin = User.builder()
                    .name("Admin")
                    .email("admin@shop.com")
                    .password(passwordEncoder.encode("admin123"))
                    .role(User.Role.ADMIN)
                    .build();
            userRepository.save(admin);
            System.out.println("Admin seeded: admin@shop.com / admin123");
        }
        if (demoAdminEnabled && !userRepository.existsByEmail("admin@loka.id")) {
            User demoAdmin = User.builder()
                    .name("Demo Admin")
                    .email("admin@loka.id")
                    .password(passwordEncoder.encode("Admin1234!"))
                    .role(User.Role.ADMIN)
                    .build();
            userRepository.save(demoAdmin);
            System.out.println("Demo admin seeded: admin@loka.id");
        }
    }
}
