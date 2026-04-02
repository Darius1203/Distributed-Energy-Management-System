package com.example.auth.services;

import com.example.auth.dtos.UserRegisterDTO;
import com.example.auth.entities.UserCredential;
import com.example.auth.repositories.UserCredentialRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserCredentialRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserCredentialRepository repository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public String saveUser(UserRegisterDTO credentialDTO) {
        UserCredential credential = new UserCredential();
        credential.setUsername(credentialDTO.getUsername());
        credential.setPassword(passwordEncoder.encode(credentialDTO.getPassword()));
        credential.setRole(credentialDTO.getRole().toUpperCase());
        repository.save(credential);
        return "User registered successfully";
    }

    public void validateToken(String token) {
        jwtService.extractUsername(token);
    }
}
