package com.example.demo.controllers;

import com.example.demo.dtos.PersonDTO;
import com.example.demo.dtos.PersonDetailsDTO;
import com.example.demo.services.PersonService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.net.URI;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/users")
public class PersonController {

    private final PersonService personService;

    public PersonController(PersonService personService) {
        this.personService = personService;
    }

    @GetMapping
    public ResponseEntity<List<PersonDTO>> getUsers() {
        return ResponseEntity.ok(personService.findPersons());
    }

    @GetMapping("/username/{username}")
    public ResponseEntity<PersonDetailsDTO> getUserByUsername(@PathVariable String username) {
        return ResponseEntity.ok(personService.findPersonByUsername(username));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PersonDetailsDTO> getUserById(@PathVariable UUID id) {
        return ResponseEntity.ok(personService.findPersonById(id));
    }

    @PostMapping
    public ResponseEntity<PersonDetailsDTO> createUser(@Valid @RequestBody PersonDetailsDTO dto) {
        PersonDetailsDTO createdPerson = personService.insert(dto);
        URI location = URI.create("/users/" + createdPerson.getId());
        return ResponseEntity.created(location).body(createdPerson);
    }

    @PutMapping("/{id}")
    public ResponseEntity<PersonDetailsDTO> updateUser(@PathVariable UUID id, @Valid @RequestBody PersonDetailsDTO dto) {
        PersonDetailsDTO updated = personService.update(id, dto);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable UUID id) {
        personService.delete(id);
        return ResponseEntity.noContent().build();
    }
}