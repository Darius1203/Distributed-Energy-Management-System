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
import com.example.device.dtos.DeviceSyncDTO;
import org.springframework.amqp.rabbit.core.RabbitTemplate;

@Service
public class DeviceService {

    private final DeviceRepository deviceRepository;
    private final RabbitTemplate rabbitTemplate;

    public DeviceService(DeviceRepository deviceRepository, RabbitTemplate rabbitTemplate) {
        this.deviceRepository = deviceRepository;
        this.rabbitTemplate = rabbitTemplate;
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

        try {
            DeviceSyncDTO syncDTO = new DeviceSyncDTO(
                    savedDevice.getId(),
                    savedDevice.getPersonId(),
                    savedDevice.getMaximumEnergyConsumption()
            );
            rabbitTemplate.convertAndSend("device_sync_queue", syncDTO);
            System.out.println("Sent sync message for device: " + savedDevice.getId());
        } catch (Exception e) {
            System.err.println("Error sending sync message: " + e.getMessage());
        }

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