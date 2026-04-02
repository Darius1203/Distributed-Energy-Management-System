package com.example.simulator.dtos;

import java.util.UUID;

public class SensorMessage {
    private long timestamp;
    private UUID device_id;
    private double measurement_value;

    public SensorMessage() {
    }

    public SensorMessage(long timestamp, UUID device_id, double measurement_value) {
        this.timestamp = timestamp;
        this.device_id = device_id;
        this.measurement_value = measurement_value;
    }

    public long getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(long timestamp) {
        this.timestamp = timestamp;
    }

    public UUID getDevice_id() {
        return device_id;
    }

    public void setDevice_id(UUID device_id) {
        this.device_id = device_id;
    }

    public double getMeasurement_value() {
        return measurement_value;
    }

    public void setMeasurement_value(double measurement_value) {
        this.measurement_value = measurement_value;
    }

    @Override
    public String toString() {
        return "SensorMessage{" +
                "timestamp=" + timestamp +
                ", device_id=" + device_id +
                ", measurement_value=" + measurement_value +
                '}';
    }
}