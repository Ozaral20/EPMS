//package com.spring.model;
//
//import jakarta.persistence.*;
//import lombok.AllArgsConstructor;
//import lombok.Getter;
//import lombok.NoArgsConstructor;
//import lombok.Setter;
//import org.hibernate.annotations.CreationTimestamp;
//import java.time.LocalDateTime;
//import java.util.ArrayList;
//import java.util.List;
//
//@Entity
//@Table(name = "departments")
//@Getter
//@Setter
//@NoArgsConstructor
//@AllArgsConstructor
//public class DepartmentEntity {
//    @Id
//    @GeneratedValue(strategy = GenerationType.IDENTITY)
//    private Long id;
//    
//    @Column(unique = true, nullable = false, length = 50)
//    private String code;
//    
//    @Column(nullable = false, length = 100)
//    private String name;
//    
//    @ManyToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "parent_department_id")
//    private DepartmentEntity parentDepartment;
//    
//    @OneToMany(mappedBy = "parentDepartment", cascade = CascadeType.ALL)
//    private List<DepartmentEntity> subDepartments = new ArrayList<>();
//    
//    @CreationTimestamp
//    @Column(name = "created_at", updatable = false)
//    private LocalDateTime createdAt;
//}

package com.spring.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SQLDelete;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "departments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
// ✅ Keep SQLDelete for soft delete
@SQLDelete(sql = "UPDATE departments SET is_active = false WHERE id = ?")
// ❌ Remove @Where - handle filtering in repository queries
public class DepartmentEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(unique = true, nullable = false, length = 50)
    private String code;
    
    @Column(nullable = false, length = 100)
    private String name;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_department_id")
    private DepartmentEntity parentDepartment;
    
    @OneToMany(mappedBy = "parentDepartment", cascade = CascadeType.ALL)
    private List<DepartmentEntity> subDepartments = new ArrayList<>();
    
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
    
    @Column(name = "is_active")
    private Boolean isActive = true;
}