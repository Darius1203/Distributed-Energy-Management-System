package com.example.chat.services;

import com.example.chat.dtos.ChatMessageDTO;
import org.springframework.stereotype.Service;

@Service
public class ChatService {

    public ChatMessageDTO processMessage(ChatMessageDTO userMessage) {
        if (userMessage.getContent() == null) return null;

        String text = userMessage.getContent().toLowerCase();
        String responseText = null;

        if (text.contains("hello") || text.contains("buna")) {
            responseText = "Hello! How can I help you with your energy consumption?";
        } else if (text.contains("consum") || text.contains("consumption")) {
            responseText = "You can view your consumption in the Dashboard charts.";
        } else if (text.contains("device") || text.contains("dispozitiv")) {
            responseText = "You can add new devices in the Admin panel.";
        } else if (text.contains("pret") || text.contains("price") || text.contains("cost")) {
            responseText = "The current energy price is standard. Check your contract.";
        } else if (text.contains("contact") || text.contains("email") || text.contains("telefon")) {
            responseText = "Support contact: admin@energy.com";
        } else if (text.contains("ore") || text.contains("hours")) {
            responseText = "Our support team is available 9:00 - 17:00.";
        } else if (text.contains("eroare") || text.contains("bug") || text.contains("error")) {
            responseText = "Please describe the error in detail for the admin.";
        } else if (text.contains("login") || text.contains("parola")) {
            responseText = "If you forgot your password, contact admin.";
        } else if (text.contains("multumesc") || text.contains("thanks")) {
            responseText = "You are welcome!";
        } else if (text.contains("bye") || text.contains("la revedere")) {
            responseText = "Goodbye! Have a nice day.";
        }

        if (responseText != null) {
            return new ChatMessageDTO(
                    "System Assistant",
                    userMessage.getSenderId(),
                    responseText,
                    false,
                    false
            );
        }

        return null;
    }
}