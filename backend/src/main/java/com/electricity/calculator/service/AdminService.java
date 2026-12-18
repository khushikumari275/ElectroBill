package com.electricity.calculator.service;

import com.electricity.calculator.model.Admin;
import com.electricity.calculator.repository.AdminRepository;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;

@Service
public class AdminService {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminService(
            AdminRepository adminRepository,
            PasswordEncoder passwordEncoder) {

        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public boolean login(String email, String password) {

        Admin admin = adminRepository.findByEmail(email)
                .orElse(null);

        if (admin == null) {
            return false;
        }

        return passwordEncoder.matches(
                password,
                admin.getPassword()
        );
    }
}