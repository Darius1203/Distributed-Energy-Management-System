package com.example.demo.services;

import com.example.demo.dtos.PersonDTO;
import com.example.demo.dtos.PersonDetailsDTO;
import com.example.demo.dtos.builders.PersonBuilder;
import com.example.demo.entities.Person;
import com.example.demo.handlers.exceptions.model.ResourceNotFoundException;
import com.example.demo.repositories.PersonRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class PersonService {

    private final PersonRepository personRepository;

    @Autowired
    public PersonService(PersonRepository personRepository) {
        this.personRepository = personRepository;
    }

    public List<PersonDTO> findPersons() {
        return personRepository.findAll().stream()
                .map(PersonBuilder::toPersonDTO)
                .collect(Collectors.toList());
    }

    public PersonDetailsDTO findPersonByUsername(String username) {
        Person person = personRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User with id " + username));
        return PersonBuilder.toPersonDetailsDTO(person);
    }

    public PersonDetailsDTO insert(PersonDetailsDTO dto) {
        Person person = PersonBuilder.toEntity(dto);
        person = personRepository.save(person);
        return PersonBuilder.toPersonDetailsDTO(person);
    }

    public void delete(UUID id) {
        if (!personRepository.existsById(id)) {
            throw new ResourceNotFoundException("User with id " + id);
        }
        personRepository.deleteById(id);
    }

    public PersonDetailsDTO update(UUID id, PersonDetailsDTO dto) {
        Person person = personRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User with id " + id));

        person.setName(dto.getName());
        person.setAddress(dto.getAddress());
        person.setAge(dto.getAge());
        person.setUsername(dto.getUsername());
        person.setRole(dto.getRole());

        if (dto.getPassword() != null && !dto.getPassword().isEmpty()) {
            person.setPassword(dto.getPassword());
        }

        Person updated = personRepository.save(person);
        return PersonBuilder.toPersonDetailsDTO(updated);
    }
}