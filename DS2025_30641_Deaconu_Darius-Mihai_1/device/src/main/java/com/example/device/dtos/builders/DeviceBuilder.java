package com.example.device.dtos.builders;

import com.example.device.dtos.DeviceDetailsDTO;
import com.example.device.entities.Device;

public class DeviceBuilder {

    private DeviceBuilder() {
    }

    public static DeviceDetailsDTO toDeviceDetailsDTO(Device device) {
        return new DeviceDetailsDTO(
                device.getId(),
                device.getName(),
                device.getDescription(),
                device.getAddress(),
                device.getMaximumEnergyConsumption(),
                device.getPersonId()
        );
    }

    public static Device toEntity(DeviceDetailsDTO dto) {
        return new Device(
                dto.getName(),
                dto.getDescription(),
                dto.getAddress(),
                dto.getMaximumEnergyConsumption(),
                dto.getPersonId()
        );
    }
}