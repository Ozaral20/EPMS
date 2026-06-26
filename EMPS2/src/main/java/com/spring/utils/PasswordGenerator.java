package com.spring.utils;

import org.springframework.stereotype.Component;

import java.security.SecureRandom;
import java.util.Random;

@Component
public class PasswordGenerator {

    private static final String UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    private static final String LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
    private static final String DIGITS = "0123456789";
    private static final String SPECIAL = "!@#$%^&*";
    private static final String ALL_CHARS = UPPERCASE + LOWERCASE + DIGITS + SPECIAL;
    
    private static final int DEFAULT_LENGTH = 10;
    private static final Random random = new SecureRandom();

    // ✅ Instance method (for dependency injection)
    public String generateSecurePassword() {
        return generateSecurePassword(DEFAULT_LENGTH);
    }

    // ✅ Instance method
    public String generateSecurePassword(int length) {
        if (length < 8) length = 8;
        if (length > 15) length = 15;

        StringBuilder password = new StringBuilder();
        
        password.append(UPPERCASE.charAt(random.nextInt(UPPERCASE.length())));
        password.append(LOWERCASE.charAt(random.nextInt(LOWERCASE.length())));
        password.append(DIGITS.charAt(random.nextInt(DIGITS.length())));
        password.append(SPECIAL.charAt(random.nextInt(SPECIAL.length())));
        
        for (int i = password.length(); i < length; i++) {
            password.append(ALL_CHARS.charAt(random.nextInt(ALL_CHARS.length())));
        }
        
        return shuffleString(password.toString());
    }

    private String shuffleString(String input) {
        char[] chars = input.toCharArray();
        for (int i = chars.length - 1; i > 0; i--) {
            int j = random.nextInt(i + 1);
            char temp = chars[i];
            chars[i] = chars[j];
            chars[j] = temp;
        }
        return new String(chars);
    }
    
    // ✅✅✅ NEW STATIC METHOD for easy calling (without @Component)
    public static String generateTemporaryPassword() {
        PasswordGenerator generator = new PasswordGenerator();
        return generator.generateSecurePassword();
    }
}