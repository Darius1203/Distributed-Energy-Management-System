package com.example.monitoring.services;

import com.example.monitoring.dtos.DeviceSyncDTO;
import com.example.monitoring.dtos.SensorMessage;
import com.example.monitoring.entities.HourlyMeasurement;
import com.example.monitoring.entities.Measurement;
import com.example.monitoring.repositories.HourlyMeasurementRepository;
import com.example.monitoring.repositories.MeasurementRepository;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;
import com.example.monitoring.entities.MonitoredDevice;
import com.example.monitoring.repositories.MonitoredDeviceRepository;

import java.util.Optional;

@Service
public class MessageListener {

    private final MeasurementRepository measurementRepository;
    private final HourlyMeasurementRepository hourlyMeasurementRepository;
    private final MonitoredDeviceRepository monitoredDeviceRepository;

    public MessageListener(MeasurementRepository measurementRepository, HourlyMeasurementRepository hourlyMeasurementRepository,
                           MonitoredDeviceRepository monitoredDeviceRepository) {
        this.measurementRepository = measurementRepository;
        this.hourlyMeasurementRepository = hourlyMeasurementRepository;
        this.monitoredDeviceRepository = monitoredDeviceRepository;
    }

    @RabbitListener(queues = "sensor_data_queue")
    public void processMeasurement(SensorMessage data) {
        Measurement m = new Measurement();
        m.setTimestamp(data.getTimestamp());
        m.setDeviceId(data.getDevice_id());
        m.setMeasurementValue(data.getMeasurement_value());
        measurementRepository.save(m);

        long hourTimestamp = (data.getTimestamp() / 3600000) * 3600000;

        Optional<HourlyMeasurement> existingHourly = hourlyMeasurementRepository
                .findByDeviceIdAndTimestamp(data.getDevice_id(), hourTimestamp);

        if (existingHourly.isPresent()) {
            HourlyMeasurement hourly = existingHourly.get();
            hourly.setTotalConsumption(hourly.getTotalConsumption() + data.getMeasurement_value());
            hourlyMeasurementRepository.save(hourly);
        } else {
            HourlyMeasurement hourly = new HourlyMeasurement();
            hourly.setDeviceId(data.getDevice_id());
            hourly.setTimestamp(hourTimestamp);
            hourly.setTotalConsumption(data.getMeasurement_value());
            hourlyMeasurementRepository.save(hourly);
        }

        System.out.println("Measurement processed: Raw saved & Hourly aggregated for device: " + data.getDevice_id());
    }

    @RabbitListener(queues = "device_sync_queue")
    public void syncDevice(DeviceSyncDTO deviceDto) {
        MonitoredDevice device = new MonitoredDevice();
        device.setId(deviceDto.getId());
        device.setMaxConsumption(deviceDto.getMaxConsumption());

        monitoredDeviceRepository.save(device);

        System.out.println("SYNC SUCCESS: Saved device " + deviceDto.getId() + " in Monitoring DB (without user_id).");
    }
}