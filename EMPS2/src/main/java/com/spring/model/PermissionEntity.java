package com.spring.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "permissions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PermissionEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 50)
    private String module;
    
    @Column(nullable = false, length = 30)
    private String action;
    
    @Enumerated(EnumType.STRING) // This tells JPA to store the name "TEAM" in the varchar column
    @Column(name = "data_scope", length = 20)
    private DataScope dataScope = DataScope.OWN;
    
    @Column(columnDefinition = "TEXT")
    private String description;
}