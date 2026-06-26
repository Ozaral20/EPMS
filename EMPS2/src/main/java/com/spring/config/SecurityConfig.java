package com.spring.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import lombok.RequiredArgsConstructor;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final UserDetailsService userDetailsService;
    private final JwtAuthFilter jwtAuthFilter;
//
//    @Bean
//    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
//        return http
//                .csrf(csrf -> csrf.disable())
//                .cors(Customizer.withDefaults())
//                .authorizeHttpRequests(auth -> auth
//                        .requestMatchers(
//                                "/api/v1/auth/**",
//                                "/api/v1/password/forgot-password",
//                                "/v3/api-docs/**",
//                                "/swagger-ui/**",
//                                "/swagger-ui.html",
//                                "/api/v1/my-info/**",
//                                "/ws",
//                                "/ws/**",
//                                "/uploads/**"  ,
//                                "/error"
//                        ).permitAll()
//                        // ✅ Password reset management endpoints - require authentication (role check via @PreAuthorize)
//                        .requestMatchers("/api/v1/password/password-reset-requests/**")
//                        .hasRole("ADMIN")
//                        .requestMatchers("/api/v1/user/change-password").authenticated()
//                        .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
//                        .requestMatchers("/api/v1/employees/import")
//                        .hasAnyAuthority("ROLE_ADMIN", "EmployeeManagement:IMPORT") 
//                    
//                    // ဝန်ထမ်းစာရင်းကြည့်ရှုခြင်း စသည်တို့အတွက် Level များ သတ်မှတ်ထားခြင်း
//                    .requestMatchers("/api/v1/employees/**")
//                        .hasAnyAuthority("L01", "L04", "ROLE_Admin") 
//                     
//                    
//                        .anyRequest().authenticated()
//                )
//                .sessionManagement(session ->
//                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
//                )
//                .authenticationProvider(authenticationProvider())
//                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)
//                .build();
//    }
    
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                .csrf(csrf -> csrf.disable())
                .cors(Customizer.withDefaults())
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(
                                "/api/v1/auth/**",
                                "/api/v1/password/forgot-password",
                                "/v3/api-docs/**",
                                "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/api/v1/my-info/**",
                                "/ws",
                                "/ws/**",
                                "/uploads/**",
                                "/error",
                                "/api/v1/team-assignments/check-primary-managers",
                                "/api/v1/continuous-feedback/departments",
                                "/api/v1/continuous-feedback/managers",
                                "/api/v1/continuous-feedback/subordinates",
                                "/api/v1/continuous-feedback/employees" 
                         ).permitAll()
                        // Password reset management endpoints - require authentication (role check via @PreAuthorize)
                        .requestMatchers("/api/v1/password/password-reset-requests/**")
                        .hasRole("ADMIN")

                        .requestMatchers("/api/v1/admin/templates/active").authenticated() // by kyi
                        // ✅ ADD THIS: Continuous Feedback endpoints
                        .requestMatchers("/api/v1/continuous-feedback/**").authenticated()//by kyi
                     
                        .requestMatchers("/api/v1/user/change-password").authenticated()
                        .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/v1/employees/import")
                        .hasAnyAuthority("ROLE_ADMIN", "EmployeeManagement:IMPORT") 
                        .requestMatchers("/api/v1/employees/**")
                        
                        .hasAnyAuthority("L01", "L04", "ROLE_Admin") 
                        .anyRequest().authenticated()
                )
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )
                .authenticationProvider(authenticationProvider())
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)
                .build();
    }

    @Bean 
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authenticationProvider = new DaoAuthenticationProvider(userDetailsService);
        authenticationProvider.setPasswordEncoder(passwordEncoder());
        return authenticationProvider; 
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}