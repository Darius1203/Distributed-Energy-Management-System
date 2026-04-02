package com.example.auth.controllers;

import com.example.auth.dtos.AuthRequestDTO;
import com.example.auth.dtos.JwtResponseDTO;
import com.example.auth.dtos.UserRegisterDTO;
import com.example.auth.entities.UserCredential;
import com.example.auth.repositories.UserCredentialRepository;
import com.example.auth.services.AuthService;
import com.example.auth.services.JwtService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;
    private final UserCredentialRepository repository;
    private final AuthenticationManager authenticationManager;
    private static final Logger log = LoggerFactory.getLogger(AuthController.class);

    private static final List<String> CLIENT_ALLOWED_PATHS = List.of(
            "/api/devices/person/",
            "/api/users/username/",
            "/api/monitoring/"
    );



    public AuthController(AuthService authService, JwtService jwtService, UserCredentialRepository repository, AuthenticationManager authenticationManager) {
        this.authService = authService;
        this.jwtService = jwtService;
        this.repository = repository;
        this.authenticationManager = authenticationManager;
    }

    @PostMapping("/register")
    public String addNewUser(@Valid @RequestBody UserRegisterDTO user) {
        return authService.saveUser(user);
    }

    @PostMapping("/login")
    public JwtResponseDTO authenticateAndGetToken(@RequestBody AuthRequestDTO authRequest) {
        Authentication authentication = authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(authRequest.getUsername(), authRequest.getPassword()));

        if (authentication.isAuthenticated()) {
            UserCredential user = repository.findByUsername(authRequest.getUsername())
                    .orElseThrow(() -> new UsernameNotFoundException("User not found!"));
            String token = jwtService.generateToken(user.getUsername(), user.getRole());
            return JwtResponseDTO.builder().accessToken(token).build();
        } else {
            throw new UsernameNotFoundException("Invalid user request!");
        }
    }

    @GetMapping("/validate")
    public String validateToken(@RequestParam("token") String token) {
        authService.validateToken(token);
        return "Token is valid";
    }

    @GetMapping("/authorize")
    public ResponseEntity<String> authorizeTraefik(
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader,
            @RequestHeader("X-Forwarded-Method") String method,
            @RequestHeader("X-Forwarded-Uri") String uri) {

        log.info("Authorizing request: {} {}", method, uri);

        if ("OPTIONS".equalsIgnoreCase(method)) {
            log.info("Preflight OPTIONS request authorized.");
            return new ResponseEntity<>("OK", new HttpHeaders(), HttpStatus.OK);
        }

        String token;
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new Exception("Missing or malformed Authorization header");
            }
            token = authHeader.substring(7);
        } catch (Exception e) {
            log.warn("Malformed Authorization header: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Missing or malformed Authorization header");
        }

        try {
            authService.validateToken(token);

            String username = jwtService.extractUsername(token);
            String role = jwtService.extractRole(token);

            log.info("Token valid. User: {}, Role: {}", username, role);

            if ("ADMIN".equals(role)) {
                log.info("ADMIN authorized.");
                HttpHeaders responseHeaders = new HttpHeaders();
                responseHeaders.add("X-Forwarded-User", username);
                responseHeaders.add("X-Forwarded-Role", role);
                return new ResponseEntity<>("OK", responseHeaders, HttpStatus.OK);
            }

            if ("CLIENT".equals(role)) {
                if (isClientAllowed(method, uri)) {
                    log.info("CLIENT authorized for {} {}", method, uri);
                    HttpHeaders responseHeaders = new HttpHeaders();
                    responseHeaders.add("X-Forwarded-User", username);
                    responseHeaders.add("X-Forwarded-Role", role);
                    return new ResponseEntity<>("OK", responseHeaders, HttpStatus.OK);
                } else {
                    log.warn("CLIENT FORBIDDEN for {} {}", method, uri);
                    return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Clients are not allowed to perform this action");
                }
            }

            log.warn("Unknown role: {}", role);
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Unknown role");

        } catch (Exception e) {
            log.warn("Invalid token: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid or expired token");
        }
    }

    private boolean isClientAllowed(String method, String uri) {
        if (!"GET".equals(method)) {
            return false;
        }
        return CLIENT_ALLOWED_PATHS.stream().anyMatch(uri::startsWith);
    }

}