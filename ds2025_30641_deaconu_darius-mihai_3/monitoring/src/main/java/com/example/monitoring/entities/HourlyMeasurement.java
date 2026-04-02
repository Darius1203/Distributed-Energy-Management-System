package com.example.monitoring.entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.UUID;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
public class HourlyMeasurement {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    private long timestamp;
    private UUID deviceId;
    private double totalConsumption;
}