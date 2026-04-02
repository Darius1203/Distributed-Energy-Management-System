package com.example.device.controllers;

import com.example.device.dtos.DeviceDetailsDTO;
import com.example.device.services.DeviceService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.net.URI;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/devices")
public class DeviceController {

    private final DeviceService deviceService;

    public DeviceController(DeviceService deviceService) {
        this.deviceService = deviceService;
    }

    @GetMapping
    public ResponseEntity<List<DeviceDetailsDTO>> getDevices() {
        return ResponseEntity.ok(deviceService.findAllDevices());
    }

    @GetMapping("/{id}")
    public ResponseEntity<DeviceDetailsDTO> getDevice(@PathVariable UUID id) {
        return ResponseEntity.ok(deviceService.findDeviceById(id));
    }

    @GetMapping("/person/{personId}")
    public ResponseEntity<List<DeviceDetailsDTO>> getDevicesByPersonId(@PathVariable UUID personId) {
        return ResponseEntity.ok(deviceService.findDevicesByPersonId(personId));
    }

    @PostMapping
    public ResponseEntity<DeviceDetailsDTO> createDevice(@Valid @RequestBody DeviceDetailsDTO dto) {
        DeviceDetailsDTO createdDevice = deviceService.insert(dto);
        URI location = URI.create("/devices/" + createdDevice.getId());
        return ResponseEntity.created(location).body(createdDevice);
    }

    @PutMapping("/{id}")
    public ResponseEntity<DeviceDetailsDTO> updateDevice(@PathVariable UUID id, @Valid @RequestBody DeviceDetailsDTO dto) {
        DeviceDetailsDTO updatedDevice = deviceService.update(id, dto);
        return ResponseEntity.ok(updatedDevice);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDevice(@PathVariable UUID id) {
        deviceService.delete(id);
        return ResponseEntity.noContent().build();
    }
}