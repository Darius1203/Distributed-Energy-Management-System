package com.example.demo.dtos;

import com.example.demo.entities.Role;
import java.util.UUID;

public class PersonDTO {
    private UUID id;
    private String name;
    private int age;
    private String username;
    private Role role;

    public PersonDTO() {}

    public PersonDTO(UUID id, String name, int age, String username, Role role) {
        this.id = id;
        this.name = name;
        this.age = age;
        this.username = username;
        this.role = role;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public int getAge() { return age; }
    public void setAge(int age) { this.age = age; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }
}