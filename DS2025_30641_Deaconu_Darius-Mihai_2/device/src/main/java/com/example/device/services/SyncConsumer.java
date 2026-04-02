package com.example.device.services;

import com.example.device.dtos.PersonSyncDTO;
import com.example.device.entities.Person;
import com.example.device.repositories.PersonRepository;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;

@Service
public class SyncConsumer {

    private final PersonRepository personRepository;

    public SyncConsumer(PersonRepository personRepository) {
        this.personRepository = personRepository;
    }

    @RabbitListener(queues = "user_sync_queue")
    public void consumeUserSync(PersonSyncDTO personDto) {
        try {
            Person person = new Person(personDto.getId(), personDto.getUsername());
            personRepository.save(person);
            System.out.println("SYNC SUCCESS: Saved user " + personDto.getUsername() + " in Device DB.");
        } catch (Exception e) {
            System.err.println("SYNC ERROR: Could not save user: " + e.getMessage());
        }
    }
}