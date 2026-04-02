package com.example.monitoring.entities;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import java.util.UUID;

@Entity
public class MonitoredDevice {
    @Id
    private UUID id;
    private float maxConsumption;
    private UUID userId;

    public MonitoredDevice() {
    }

    public MonitoredDevice(UUID id, float maxConsumption, UUID userId) {
        this.id = id;
        this.maxConsumption = maxConsumption;
        this.userId = userId;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public float getMaxConsumption() { return maxConsumption; }
    public void setMaxConsumption(float maxConsumption) { this.maxConsumption = maxConsumption; }

    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
}