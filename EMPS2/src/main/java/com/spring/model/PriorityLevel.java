package com.spring.model;

public enum PriorityLevel {
    CRITICAL("🔴 Critical"),
    HIGH("🟠 High"),
    MEDIUM("🟡 Medium"),
    LOWER("🟢 Lower");
    
    private final String displayName;
    
    PriorityLevel(String displayName) {
        this.displayName = displayName;
    }
    
    public String getDisplayName() {
        return displayName;
    }
}