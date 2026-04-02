package com.example.loadbalancer.service;

import org.springframework.amqp.core.Message;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;

@Service
public class MessageRouter {

    private final RabbitTemplate rabbitTemplate;
    private int counter = 0;

    private final String[] TARGET_QUEUES = {"monitoring_queue_1", "monitoring_queue_2"};

    public MessageRouter(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    @RabbitListener(queues = "sensor_data_queue")
    public void routeMessage(Message message) {

        int index = counter % TARGET_QUEUES.length;
        String targetQueue = TARGET_QUEUES[index];
        counter++;

        System.out.println("LB: Routing message to -> " + targetQueue);

        rabbitTemplate.convertAndSend(targetQueue, message);
    }
}