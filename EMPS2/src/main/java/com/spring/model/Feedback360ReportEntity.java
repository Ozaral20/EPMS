package com.spring.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "feedback_360_reports")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Feedback360ReportEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewee_id", nullable = false)
    private UserEntity reviewee;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cycle_id", nullable = false)
    private Feedback360CycleEntity cycle;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "generated_by_id")
    private UserEntity generatedBy;
    
    @CreationTimestamp
    @Column(name = "generated_at", updatable = false)
    private LocalDateTime generatedAt;
    
    @Column(name = "average_ratings", columnDefinition = "json")
    private String averageRatings;
    
    @Column(name = "ratings_by_role", columnDefinition = "json")
    private String ratingsByRole;
    
    @Column(name = "anonymized_comments", columnDefinition = "json")
    private String anonymizedComments;
    
    @Column(columnDefinition = "json")
    private String strengths;
    
    @Column(name = "areas_for_improvement", columnDefinition = "json")
    private String areasForImprovement;
    
    @Column(name = "overall_rating", precision = 3, scale = 2)
    private BigDecimal overallRating;  // ✅ Changed from Double to BigDecimal
    
    
    @Column(name = "is_shared")
    private Boolean isShared = false;
    
    @Column(name = "shared_at")
    private LocalDateTime sharedAt;
    
    @Column(name = "report_file_path", length = 500)
    private String reportFilePath;
}