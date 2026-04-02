package com.example.device.services;

import com.example.device.dtos.DeviceDetailsDTO;
import com.example.device.dtos.builders.DeviceBuilder;
import com.example.device.entities.Device;
import com.example.device.repositories.DeviceRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class DeviceService {

    private final DeviceRepository deviceRepository;

    public DeviceService(DeviceRepository deviceRepository) {
        this.deviceRepository = deviceRepository;
    }

    public List<DeviceDetailsDTO> findAllDevices() {
        return deviceRepository.findAll().stream()
                .map(DeviceBuilder::toDeviceDetailsDTO)
                .collect(Collectors.toList());
    }

    public List<DeviceDetailsDTO> findDevicesByPersonId(UUID personId) {
        return deviceRepository.findAllByPersonId(personId).stream()
                .map(DeviceBuilder::toDeviceDetailsDTO)
                .collect(Collectors.toList());
    }

    public DeviceDetailsDTO findDeviceById(UUID id) {
        Device device = deviceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Device not found with id: " + id));
        return DeviceBuilder.toDeviceDetailsDTO(device);
    }

    public DeviceDetailsDTO insert(DeviceDetailsDTO dto) {
        Device device = DeviceBuilder.toEntity(dto);
        Device savedDevice = deviceRepository.save(device);
        return DeviceBuilder.toDeviceDetailsDTO(savedDevice);
    }

    public DeviceDetailsDTO update(UUID id, DeviceDetailsDTO dto) {
        Device device = deviceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Device not found with id: " + id));

        device.setName(dto.getName());
        device.setDescription(dto.getDescription());
        device.setAddress(dto.getAddress());
        device.setMaximumEnergyConsumption(dto.getMaximumEnergyConsumption());
        device.setPersonId(dto.getPersonId());

        Device updatedDevice = deviceRepository.save(device);
        return DeviceBuilder.toDeviceDetailsDTO(updatedDevice);
    }

    public void delete(UUID id) {
        if (!deviceRepository.existsById(id)) {
            throw new RuntimeException("Device not found with id: " + id);
        }
        deviceRepository.deleteById(id);
    }
}