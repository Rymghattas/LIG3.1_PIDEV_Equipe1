package com.devondeck.controller;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.devondeck.entity.Developer;
import com.devondeck.entity.Organization;
import com.devondeck.entity.User;
import com.devondeck.service.AuthService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final AuthenticationManager authenticationManager;

    public AuthController(AuthService authService,
                          AuthenticationManager authenticationManager) {
        this.authService = authService;
        this.authenticationManager = authenticationManager;
    }

    @PostMapping("/register/developer")
    @ResponseStatus(HttpStatus.CREATED)
    public Developer registerDeveloper(@RequestBody Developer developer) {
        return authService.registerDeveloper(developer);
    }

    @PostMapping("/register/organization")
    @ResponseStatus(HttpStatus.CREATED)
    public Organization registerOrganization(@RequestBody Organization organization) {
        return authService.registerOrganization(organization);
    }

    // Corps JSON : {"email": "...", "password": "..."}  (on réutilise l'entité User)
    @PostMapping("/login")
    public Object login(@RequestBody User user,
                        HttpServletRequest request,
                        HttpServletResponse response) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        user.getEmail().trim().toLowerCase(),
                        user.getPassword()));

        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);

        request.getSession(true).setAttribute(
                HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY,
                context);

        response.setHeader("Cache-Control", "no-store");
        return authService.login(user.getEmail(), user.getPassword());
    }

    @PostMapping("/logout")
    public void logout(HttpServletRequest request) {
        SecurityContextHolder.clearContext();
        if (request.getSession(false) != null) {
            request.getSession(false).invalidate();
        }
    }
}
