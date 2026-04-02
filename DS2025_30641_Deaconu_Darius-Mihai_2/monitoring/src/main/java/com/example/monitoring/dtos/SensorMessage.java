package com.example.monitoring.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class SensorMessage {
    private long timestamp;
    private UUID device_id;
    private double measurement_value;
}