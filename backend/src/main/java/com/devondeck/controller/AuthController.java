package com.devondeck.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.devondeck.entity.Developer;
import com.devondeck.entity.Organization;
import com.devondeck.entity.User;
import com.devondeck.service.AuthService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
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
    public Object login(@RequestBody User user) {
        return authService.login(user.getEmail(), user.getPassword());
    }
}
