
package com.devondeck.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.*;

import com.devondeck.entity.Developer;
import com.devondeck.entity.Organization;
import com.devondeck.entity.User;
import com.devondeck.service.AuthService;

import jakarta.servlet.http.HttpServletRequest;
import java.security.Principal;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final AuthenticationManager authenticationManager;

    public AuthController(
            AuthService authService,
            AuthenticationManager authenticationManager) {

        this.authService = authService;
        this.authenticationManager = authenticationManager;
    }

    // INSCRIPTION DEVELOPPEUR
    @PostMapping("/register/developer")
    @ResponseStatus(HttpStatus.CREATED)
    public Developer registerDeveloper(@RequestBody Developer developer) {
        return authService.registerDeveloper(developer);
    }

    // INSCRIPTION ORGANISATION
    @PostMapping("/register/organization")
    @ResponseStatus(HttpStatus.CREATED)
    public Organization registerOrganization(@RequestBody Organization organization) {
        return authService.registerOrganization(organization);
    }

    // CONNEXION : DEVELOPER / ORGANIZATION / ADMIN
    @PostMapping("/login")
    public Object login(@RequestBody User user, HttpServletRequest request) {

        if (user.getEmail() == null || user.getPassword() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "L'email et le mot de passe sont obligatoires.");
        }

        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            user.getEmail().trim().toLowerCase(),
                            user.getPassword()));
        } catch (DisabledException e) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Ce compte est désactivé.");
        } catch (AuthenticationException e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                    "Email ou mot de passe incorrect.");
        }

        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);

        request.getSession(true).setAttribute(
                HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, context);

        return authService.login(user.getEmail(), user.getPassword());
    }

    // Restaure la session après un rafraîchissement de la page
    @GetMapping("/me")
    public Object me(Principal principal) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Non connecté.");
        }
        return authService.profilParEmail(principal.getName());
    }

    // DECONNEXION
    @PostMapping("/logout")
    public ResponseEntity<String> logout(HttpServletRequest request) {

        SecurityContextHolder.clearContext();

        var session = request.getSession(false);

        if (session != null) {
            session.invalidate();
        }

        return ResponseEntity.ok("Déconnexion réussie.");
    }
}
