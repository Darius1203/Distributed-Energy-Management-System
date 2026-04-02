package com.example.monitoring.config;

import org.springframework.amqp.core.Queue;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMqConfig {

    @Bean
    public Queue sensorQueue() {
        return new Queue("sensor_data_queue", true);
    }

    @Bean
    public Queue userSyncQueue() {
        return new Queue("user_sync_queue", true);
    }

    @Bean
    public Queue deviceSyncQueue() {
        return new Queue("device_sync_queue", true);
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }
}