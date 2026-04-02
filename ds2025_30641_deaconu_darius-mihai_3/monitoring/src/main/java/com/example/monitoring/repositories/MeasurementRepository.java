package com.example.monitoring.repositories;

import com.example.monitoring.entities.Measurement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface MeasurementRepository extends JpaRepository<Measurement, UUID> {
    List<Measurement> findByDeviceId(UUID deviceId);

    List<Measurement> findByDeviceIdAndTimestampBetween(UUID deviceId, long startTime, long endTime);
}