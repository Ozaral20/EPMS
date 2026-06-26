package com.spring.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

@Configuration
@EnableScheduling
public class SchedulingConfig {
    // This enables @Scheduled annotations across the entire application
    // The processDueNotifications() cron job won't work without this!
}