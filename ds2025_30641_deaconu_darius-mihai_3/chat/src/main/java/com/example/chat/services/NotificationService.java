package com.example.chat.services;

import com.example.chat.dtos.NotificationDTO;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @RabbitListener(queues = "notification_queue")
    public void handleNotification(NotificationDTO notification) {
        System.out.println("ALERTA MONITORING PRIMITA: " + notification.getMessage() + " -> User: " + notification.getPersonId());

        messagingTemplate.convertAndSend("/queue/notifications/" + notification.getPersonId(), notification);
    }
}