package com.example.demo.services;

import com.example.demo.dtos.PersonSyncDTO;
import com.example.demo.entities.Person;
import com.example.demo.entities.Role;
import com.example.demo.repositories.PersonRepository;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;

@Service
public class UserSyncListener {

    private final PersonRepository personRepository;

    public UserSyncListener(PersonRepository personRepository) {
        this.personRepository = personRepository;
    }

    @RabbitListener(queues = "user_sync_queue")
    public void consumeUserSync(PersonSyncDTO syncDTO) {
        if (personRepository.existsById(syncDTO.getId())) {
            return;
        }

        Person person = new Person();
        person.setId(syncDTO.getId());
        person.setUsername(syncDTO.getUsername());
        person.setName(syncDTO.getUsername());
        person.setAddress("Unknown");
        person.setAge(18);
        person.setPassword("hidden");
        person.setRole(Role.CLIENT);

        personRepository.save(person);
        System.out.println("SYNC DEMO: Utilizator salvat/sincronizat: " + syncDTO.getUsername());
    }
}