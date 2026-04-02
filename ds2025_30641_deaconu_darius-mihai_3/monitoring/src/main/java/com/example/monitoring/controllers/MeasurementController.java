package com.example.monitoring.controllers;

import com.example.monitoring.entities.Measurement;
import com.example.monitoring.repositories.MeasurementRepository;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/monitoring")
public class MeasurementController {

    private final MeasurementRepository repository;

    public MeasurementController(MeasurementRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/{deviceId}")
    public List<Measurement> getMeasurements(
            @PathVariable UUID deviceId,
            @RequestParam("date") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        long startTime = date.atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli();
        long endTime = date.plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli();

        return repository.findByDeviceIdAndTimestampBetween(deviceId, startTime, endTime);
    }
}