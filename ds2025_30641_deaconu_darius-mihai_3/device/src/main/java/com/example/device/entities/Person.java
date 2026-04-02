package com.example.device.entities;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "users_sync")
public class Person {
    @Id
    private UUID id;
    private String username;

    public Person() {}

    public Person(UUID id, String username) {
        this.id = id;
        this.username = username;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
}