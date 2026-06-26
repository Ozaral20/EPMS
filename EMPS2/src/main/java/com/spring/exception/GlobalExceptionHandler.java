

package com.spring.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, String>> handleRuntimeException(RuntimeException ex) {
        Map<String, String> response = new HashMap<>();
        String message = ex.getMessage();
        
        // ✅ Handle null message
        if (message == null) {
            message = "An unexpected error occurred";
        }
        
        response.put("message", message);
        
        // ✅ Check for LOCKED message (account lock) - 401
        if (message.contains("LOCKED:")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }
        
        // ✅ Check for token expired - 401
        if (message.contains("expired") || message.contains("token")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }
        
        // ✅ Check for duplicate/conflict errors - 409
        if (message.contains("already exists") || 
            message.contains("duplicate") || 
            message.contains("Duplicate")) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
        }
        
        // ✅ Check for validation/not found errors - 404
        if (message.contains("not found")) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
        
        // ✅ Check for validation errors - 400
        if (message.contains("required") || message.contains("invalid")) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
        
        // ✅ For all other errors - 500
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }
}