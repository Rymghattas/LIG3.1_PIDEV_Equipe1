package com.devondeck.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.devondeck.service.AdminService;

@RestController
@RequestMapping("/api/admin")   // protégé par hasRole("ADMIN") dans SecurityConfig
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @DeleteMapping("/developers/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimerDeveloppeur(@PathVariable Long id) {
        adminService.supprimerDeveloppeur(id);
    }

    @DeleteMapping("/organizations/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimerOrganisation(@PathVariable Long id) {
        adminService.supprimerOrganisation(id);
    }
}