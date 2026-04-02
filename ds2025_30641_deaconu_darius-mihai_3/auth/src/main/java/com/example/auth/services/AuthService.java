package com.example.auth.services;

import com.example.auth.dtos.PersonSyncDTO;
import com.example.auth.dtos.UserRegisterDTO;
import com.example.auth.entities.UserCredential;
import com.example.auth.repositories.UserCredentialRepository;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserCredentialRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final RabbitTemplate rabbitTemplate;

    public AuthService(UserCredentialRepository repository, PasswordEncoder passwordEncoder, JwtService jwtService, RabbitTemplate rabbitTemplate) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.rabbitTemplate = rabbitTemplate;
    }

    public String saveUser(UserRegisterDTO credentialDTO) {
        UserCredential credential = new UserCredential();
        credential.setUsername(credentialDTO.getUsername());
        credential.setPassword(passwordEncoder.encode(credentialDTO.getPassword()));
        credential.setRole(credentialDTO.getRole().toUpperCase());

        UserCredential savedUser = repository.save(credential);

        try {
            PersonSyncDTO syncData = new PersonSyncDTO(savedUser.getId(), savedUser.getUsername());
            rabbitTemplate.convertAndSend("user_sync_queue", syncData);
            System.out.println("Sync message sent for user: " + savedUser.getUsername());
        } catch (Exception e) {
            System.err.println("Failed to send sync message: " + e.getMessage());
        }

        return "User registered successfully";
    }

    public void validateToken(String token) {
        jwtService.extractUsername(token);
    }
}