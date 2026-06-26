//package com.spring.dto;
//
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//
//@Data
//@Builder
//@NoArgsConstructor
//@AllArgsConstructor
//public class UserListDTO {
//    private Long id;
//    private String staffNo;
//    private String staffName;
//    private String email;
//    private String department;
//    private String position;
//    private Boolean isActive;
//    //for team assignment
//    //TDS
//   private String levelCode;
//  
//}


package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserListDTO {
    private Long id;
    private String staffNo;
    private String staffName;
    private String email;
    private Object department;  
    private Object position; 
    private String levelCode;
    private Boolean isActive;
    private String joinDate; 
}