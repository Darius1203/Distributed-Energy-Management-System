package com.example.chat.controllers;

import com.example.chat.dtos.ChatMessageDTO;
import com.example.chat.services.ChatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
public class ChatController {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private ChatService chatService;

    @MessageMapping("/chat")
    public void processMessage(@Payload ChatMessageDTO chatMessage) {
        messagingTemplate.convertAndSend("/queue/messages/" + chatMessage.getReceiverId(), chatMessage);

        messagingTemplate.convertAndSend("/queue/messages/" + chatMessage.getSenderId(), chatMessage);

        ChatMessageDTO botResponse = chatService.processMessage(chatMessage);
        if (botResponse != null) {
            messagingTemplate.convertAndSend("/queue/messages/" + botResponse.getReceiverId(), botResponse);
        }
    }

    @MessageMapping("/typing")
    public void typingNotification(@Payload ChatMessageDTO typingDetails) {
        messagingTemplate.convertAndSend("/queue/typing/" + typingDetails.getReceiverId(), typingDetails);
    }

    @MessageMapping("/read")
    public void readNotification(@Payload ChatMessageDTO readDetails) {
        readDetails.setRead(true);
        messagingTemplate.convertAndSend("/queue/read/" + readDetails.getReceiverId(), readDetails);
    }
}