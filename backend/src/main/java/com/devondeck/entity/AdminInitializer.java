
package com.devondeck.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.devondeck.entity.Role;
import com.devondeck.entity.User;
import com.devondeck.repository.UserRepository;

@Component
public class AdminInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        String email = System.getenv("DEVONDECK_ADMIN_EMAIL");
        String password = System.getenv("DEVONDECK_ADMIN_PASSWORD");

        // Si les informations ne sont pas configurées, on ne crée rien.
        if (email == null || email.isBlank()
                || password == null || password.isBlank()) {
            System.out.println("Configuration Admin absente.");
            return;
        }

        email = email.trim().toLowerCase();

        // Vérifier si cet email existe déjà.
        var existingUser = userRepository.findByEmail(email);

        if (existingUser.isPresent()) {

            if (existingUser.get().getRole() != Role.ADMIN) {
                throw new IllegalStateException(
                        "Cet email appartient déjà à un autre type de compte.");
            }

            System.out.println("Le compte Admin existe déjà.");
            return;
        }

        // Créer le compte Admin.
        User admin = new User();
        admin.setEmail(email);
        admin.setPassword(passwordEncoder.encode(password));
        admin.setRole(Role.ADMIN);
        admin.setStatus(true);

        userRepository.save(admin);

        System.out.println("Compte Admin créé avec succès.");
    }
}
