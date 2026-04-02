package com.example.demo.dtos;

import com.example.demo.dtos.validators.annotation.AgeLimit;
import com.example.demo.entities.Role;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public class PersonDetailsDTO {
    private UUID id;

    @NotEmpty
    private String name;

    @NotEmpty
    private String address;

    @AgeLimit(18)
    private int age;

    @NotEmpty
    private String username;

    private String password;

    @NotNull
    private Role role;

    public PersonDetailsDTO() {}

    public PersonDetailsDTO(String name, String address, int age, String username, String password, Role role) {
        this.name = name;
        this.address = address;
        this.age = age;
        this.username = username;
        this.password = password;
        this.role = role;
    }

    public PersonDetailsDTO(UUID id, String name, String address, int age, String username, String password, Role role) {
        this.id = id;
        this.name = name;
        this.address = address;
        this.age = age;
        this.username = username;
        this.password = password;
        this.role = role;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }



    public int getAge() { return age; }
    public void setAge(int age) { this.age = age; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }
}