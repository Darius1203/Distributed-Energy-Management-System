package com.example.monitoring.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class DeviceSyncDTO {
    private UUID id;
    private UUID userId;
    private float maxConsumption;
}