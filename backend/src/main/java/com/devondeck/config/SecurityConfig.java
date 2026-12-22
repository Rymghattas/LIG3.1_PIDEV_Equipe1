
package com.devondeck.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.devondeck.repository.UserRepository;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
                .cors(Customizer.withDefaults())
                .csrf(csrf -> csrf.disable())
                .securityContext(context -> context.requireExplicitSave(false))

                .exceptionHandling(e -> e
                        .authenticationEntryPoint(
                                new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)
                        )
                )

                .authorizeHttpRequests(auth -> auth

                        // Authentification
                        .requestMatchers("/api/auth/**").permitAll()

                        // Chatbot accessible aux visiteurs et aux utilisateurs connectés
                        .requestMatchers(HttpMethod.POST, "/api/chatbot").permitAll()

                        // Informations personnelles
                        .requestMatchers("/api/auth/me").authenticated()

                        // Administration
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")

                        // Suppression réservée à l'administrateur
                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/developers/**",
                                "/api/organizations/**"
                        ).hasRole("ADMIN")

                        // Candidatures
                        .requestMatchers("/api/applications/*/cover-letter").authenticated()
                        .requestMatchers("/api/applications/**").authenticated()

                        // Matching
                        .requestMatchers("/api/matching/**").authenticated()

                        // Messagerie
                        .requestMatchers("/api/messages/**").authenticated()

                        // Évaluations
                        .requestMatchers("/api/evaluations/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/evaluations/**").authenticated()

                        // Autres routes publiques
                        .anyRequest().permitAll()
                );

        return http.build();
    }

    // Encodage des mots de passe
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // Chargement des utilisateurs
    @Bean
    public UserDetailsService userDetailsService(UserRepository userRepository) {

        return email -> userRepository.findByEmail(email.trim().toLowerCase())
                .map(user -> User.withUsername(user.getEmail())
                        .password(user.getPassword())
                        .authorities("ROLE_" + user.getRole().name())
                        .disabled(Boolean.FALSE.equals(user.getStatus()))
                        .build()
                )
                .orElseThrow(() ->
                        new UsernameNotFoundException("Utilisateur introuvable")
                );
    }

    // Gestion de l'authentification
    @Bean
    public AuthenticationManager authenticationManager(
            UserDetailsService userDetailsService,
            PasswordEncoder passwordEncoder) {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider(userDetailsService);

        provider.setPasswordEncoder(passwordEncoder);

        return new ProviderManager(provider);
    }

    // Configuration CORS
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration config = new CorsConfiguration();

        config.setAllowedOriginPatterns(
                List.of(
                        "http://localhost:*",
                        "http://127.0.0.1:*"
                )
        );

        config.setAllowedMethods(
                List.of(
                        "GET",
                        "POST",
                        "PUT",
                        "PATCH",
                        "DELETE",
                        "OPTIONS"
                )
        );

        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", config);

        return source;
    }
}
