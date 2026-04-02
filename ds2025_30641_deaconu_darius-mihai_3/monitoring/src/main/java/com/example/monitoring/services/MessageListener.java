package com.example.monitoring.services;

import com.example.monitoring.dtos.DeviceSyncDTO;
import com.example.monitoring.dtos.NotificationDTO;
import com.example.monitoring.dtos.SensorMessage;
import com.example.monitoring.entities.HourlyMeasurement;
import com.example.monitoring.entities.Measurement;
import com.example.monitoring.entities.MonitoredDevice;
import com.example.monitoring.repositories.HourlyMeasurementRepository;
import com.example.monitoring.repositories.MeasurementRepository;
import com.example.monitoring.repositories.MonitoredDeviceRepository;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class MessageListener {

    private final MeasurementRepository measurementRepository;
    private final HourlyMeasurementRepository hourlyMeasurementRepository;
    private final MonitoredDeviceRepository monitoredDeviceRepository;
    private final RabbitTemplate rabbitTemplate;

    public MessageListener(MeasurementRepository measurementRepository,
                           HourlyMeasurementRepository hourlyMeasurementRepository,
                           MonitoredDeviceRepository monitoredDeviceRepository,
                           RabbitTemplate rabbitTemplate) {
        this.measurementRepository = measurementRepository;
        this.hourlyMeasurementRepository = hourlyMeasurementRepository;
        this.monitoredDeviceRepository = monitoredDeviceRepository;
        this.rabbitTemplate = rabbitTemplate;
    }

    @RabbitListener(queues = "${monitoring.queue.name}")
    public void processMeasurement(SensorMessage data) {
        System.out.println("MONITORING: Received data for device " + data.getDevice_id());

        Measurement m = new Measurement();
        m.setTimestamp(data.getTimestamp());
        m.setDeviceId(data.getDevice_id());
        m.setMeasurementValue(data.getMeasurement_value());
        measurementRepository.save(m);

        long hourTimestamp = (data.getTimestamp() / 3600000) * 3600000;

        Optional<HourlyMeasurement> existingHourly = hourlyMeasurementRepository
                .findByDeviceIdAndTimestamp(data.getDevice_id(), hourTimestamp);

        double newTotal;
        if (existingHourly.isPresent()) {
            HourlyMeasurement hourly = existingHourly.get();
            newTotal = hourly.getTotalConsumption() + data.getMeasurement_value();
            hourly.setTotalConsumption(newTotal);
            hourlyMeasurementRepository.save(hourly);
        } else {
            HourlyMeasurement hourly = new HourlyMeasurement();
            hourly.setDeviceId(data.getDevice_id());
            hourly.setTimestamp(hourTimestamp);
            newTotal = data.getMeasurement_value();
            hourly.setTotalConsumption(newTotal);
            hourlyMeasurementRepository.save(hourly);
        }

        checkOverconsumption(data.getDevice_id(), newTotal);
    }

    private void checkOverconsumption(java.util.UUID deviceId, double currentTotal) {
        Optional<MonitoredDevice> deviceOpt = monitoredDeviceRepository.findById(deviceId);

        if (deviceOpt.isPresent()) {
            MonitoredDevice device = deviceOpt.get();

            if (currentTotal > device.getMaxConsumption()) {
                if (device.getUserId() != null) {
                    System.out.println("ALERTA: Device " + deviceId + " a depasit limita! UserID: " + device.getUserId());

                    NotificationDTO notif = new NotificationDTO(
                            "Consum ridicat (" + currentTotal + " > " + device.getMaxConsumption() + ") la dispozitivul " + deviceId,
                            device.getUserId(),
                            deviceId
                    );

                    rabbitTemplate.convertAndSend("notification_queue", notif);
                } else {
                    System.out.println("ALERTA: Device " + deviceId + " a depasit limita, dar nu are User asignat.");
                }
            }
        }
    }

    @RabbitListener(queues = "device_sync_queue")
    public void syncDevice(DeviceSyncDTO deviceDto) {
        MonitoredDevice device = new MonitoredDevice();
        device.setId(deviceDto.getId());
        device.setMaxConsumption(deviceDto.getMaxConsumption());
        device.setUserId(deviceDto.getUserId());

        monitoredDeviceRepository.save(device);
        System.out.println("SYNC MONITORING: Device " + deviceDto.getId() + " legat de User " + deviceDto.getUserId());
    }
}