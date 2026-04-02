package com.example.monitoring.repositories;

import com.example.monitoring.entities.HourlyMeasurement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface HourlyMeasurementRepository extends JpaRepository<HourlyMeasurement, UUID> {
    Optional<HourlyMeasurement> findByDeviceIdAndTimestamp(UUID deviceId, long timestamp);
}