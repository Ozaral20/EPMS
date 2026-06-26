// dto/PaginationParams.java
package com.spring.dto;

import lombok.Data;

@Data
public class PaginationParams {
    private int page = 1;
    private int pageSize = 10;
    private String search = "";
    
    public int getOffset() {
        return (page - 1) * pageSize;
    }
}