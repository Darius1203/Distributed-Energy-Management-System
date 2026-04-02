package com.example.monitoring.dtos;

import java.util.UUID;

public class NotificationDTO {
    private String message;
    private UUID personId;
    private UUID deviceId;

    public NotificationDTO() {
    }

    public NotificationDTO(String message, UUID personId, UUID deviceId) {
        this.message = message;
        this.personId = personId;
        this.deviceId = deviceId;
    }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public UUID getPersonId() { return personId; }
    public void setPersonId(UUID personId) { this.personId = personId; }

    public UUID getDeviceId() { return deviceId; }
    public void setDeviceId(UUID deviceId) { this.deviceId = deviceId; }
}