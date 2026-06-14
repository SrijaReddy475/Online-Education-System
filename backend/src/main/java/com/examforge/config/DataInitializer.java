package com.examforge.config;

import com.examforge.entity.User;
import com.examforge.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.util.Optional;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        Optional<User> existing = userRepository.findByEmail("admin@examforge.com");
        if (existing.isPresent()) {
            User admin = existing.get();
            admin.setPassword(passwordEncoder.encode("Admin@123"));
            admin.setName("Admin User");
            admin.setRole(User.Role.ADMIN);
            userRepository.save(admin);
            System.out.println("Default admin user password reset successfully: admin@examforge.com / Admin@123");
        } else {
            User admin = new User();
            admin.setName("Admin User");
            admin.setEmail("admin@examforge.com");
            admin.setPassword(passwordEncoder.encode("Admin@123"));
            admin.setRole(User.Role.ADMIN);
            userRepository.save(admin);
            System.out.println("Default admin user created successfully: admin@examforge.com / Admin@123");
        }
    }
}
