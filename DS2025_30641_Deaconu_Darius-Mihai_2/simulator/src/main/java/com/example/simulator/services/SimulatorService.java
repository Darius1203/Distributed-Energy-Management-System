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
    private double lastMeasurement;

    @Value("${simulator.device-id}")
    private String deviceIdString;

    public SimulatorService(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
        this.lastMeasurement = 10.0;
    }


    @Scheduled(fixedRate = 3000)
    public void simulateData() {
        try {
            UUID deviceId = UUID.fromString(deviceIdString);


            double change = (random.nextDouble() - 0.5) * 5;
            double measurementValue = lastMeasurement + change;

            if (measurementValue < 0) measurementValue = 0;
            lastMeasurement = measurementValue;

            long timestamp = System.currentTimeMillis();

            SensorMessage message = new SensorMessage(
                    timestamp,
                    deviceId,
                    measurementValue
            );

            System.out.println("Sending message: " + message);
            rabbitTemplate.convertAndSend("sensor_data_queue", message);

        } catch (IllegalArgumentException e) {
            System.err.println("INVALID CONFIG: Device ID din application.properties nu este un UUID valid.");
        } catch (Exception e) {
            System.err.println("Eroare la trimiterea mesajului: " + e.getMessage());
        }
    }
}