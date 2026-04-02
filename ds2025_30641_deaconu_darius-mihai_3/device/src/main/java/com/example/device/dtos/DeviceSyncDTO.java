package com.example.device.dtos;

import java.util.UUID;

public class DeviceSyncDTO {
    private UUID id;
    private UUID userId;
    private float maxConsumption;

    public DeviceSyncDTO() {
    }

    public DeviceSyncDTO(UUID id, UUID userId, float maxConsumption) {
        this.id = id;
        this.userId = userId;
        this.maxConsumption = maxConsumption;
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getUserId() {
        return userId;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
    }

    public float getMaxConsumption() {
        return maxConsumption;
    }

    public void setMaxConsumption(float maxConsumption) {
        this.maxConsumption = maxConsumption;
    }

    @Override
    public String toString() {
        return "DeviceSyncDTO{" +
                "id=" + id +
                ", userId=" + userId +
                ", maxConsumption=" + maxConsumption +
                '}';
    }
}