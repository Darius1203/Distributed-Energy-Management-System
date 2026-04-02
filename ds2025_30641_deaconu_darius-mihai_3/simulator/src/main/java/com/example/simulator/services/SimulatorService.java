package com.example.simulator.services;

import com.example.simulator.dtos.SensorMessage;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.Random;
import java.util.UUID;

@Service
@EnableScheduling
public class SimulatorService {

    private final RabbitTemplate rabbitTemplate;
    private final Random random = new Random();
    private double currentConsumption = 0.5;

    @Value("${simulator.device-id}")
    private String deviceIdString;

    public SimulatorService(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    @Scheduled(fixedRate = 5000)
    public void simulateData() {
        try {
            UUID deviceId = UUID.fromString(deviceIdString);

            double change = (random.nextDouble() - 0.3) * 2.0;
            currentConsumption += change;

            if (currentConsumption < 0) currentConsumption = 0;

            long timestamp = System.currentTimeMillis();

            SensorMessage message = new SensorMessage(
                    timestamp,
                    deviceId,
                    currentConsumption
            );

            System.out.println("SIMULATOR: Sending " + currentConsumption + " kWh for device " + deviceId);

            rabbitTemplate.convertAndSend("sensor_data_queue", message);

        } catch (IllegalArgumentException e) {
            System.err.println("ERROARE CONFIG: ID-ul device-ului '" + deviceIdString + "' nu este un UUID valid.");
        } catch (Exception e) {
            System.err.println("ERROARE SIMULATOR: " + e.getMessage());
        }
    }
}