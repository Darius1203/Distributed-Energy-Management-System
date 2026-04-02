package com.example.monitoring.repositories;

import com.example.monitoring.entities.MonitoredDevice;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface MonitoredDeviceRepository extends JpaRepository<MonitoredDevice, UUID> {
}