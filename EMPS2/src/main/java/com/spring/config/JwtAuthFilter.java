//package com.spring.config;
//
//import com.spring.service.JwtService;
//import jakarta.servlet.FilterChain;
//import jakarta.servlet.ServletException;
//import jakarta.servlet.http.HttpServletRequest;
//import jakarta.servlet.http.HttpServletResponse;
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
//import org.springframework.security.core.authority.SimpleGrantedAuthority;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.security.core.userdetails.UserDetails;
//import org.springframework.security.core.userdetails.UserDetailsService;
//import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
//import org.springframework.stereotype.Component;
//import org.springframework.web.filter.OncePerRequestFilter;
//
//import java.io.IOException;
//import java.util.ArrayList;
//import java.util.List;
//import java.util.stream.Collectors;
//
//@Slf4j
//@Component
//@RequiredArgsConstructor
//public class JwtAuthFilter extends OncePerRequestFilter {
//    private final JwtService jwtService;
//    private final UserDetailsService userDetailsService;
//
//    @Override
//    protected boolean shouldNotFilter(HttpServletRequest request) throws ServletException {
//        String path = request.getServletPath();
//        return path.startsWith("/api/v1/auth/") || path.startsWith("/uploads/");
//    }
//
//    @Override
//    protected void doFilterInternal(
//            HttpServletRequest request, 
//            HttpServletResponse response, 
//            FilterChain filterChain
//    ) throws ServletException, IOException {
//        
//        final String authHeader = request.getHeader("Authorization");
//        
//        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
//            filterChain.doFilter(request, response);
//            return;
//        }
//        
//        final String jwt = authHeader.substring(7);
//        final String username = jwtService.extractUsername(jwt);
//
//        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
//            UserDetails userDetails = userDetailsService.loadUserByUsername(username);
//
//            if (jwtService.isTokenValid(jwt, userDetails)) {
//                
//                // 🔥 UPDATED: Token ထဲမှ Database Permissions များ (e.g., EmployeeManagement:IMPORT) ကို ဆွဲထုတ်ခြင်း
//                List<String> permissions = jwtService.extractPermissions(jwt);
//                if (permissions == null) permissions = new ArrayList<>();
//                
//                // Permission Strings များကို Security Authorities အဖြစ် ပြောင်းလဲခြင်း
//                List<SimpleGrantedAuthority> authorities = permissions.stream()
//                        .map(SimpleGrantedAuthority::new)
//                        .collect(Collectors.toList());
//
//                // UserDetails ထဲမှ ရှိရင်းစွဲ Roles များ (e.g., ROLE_Admin) ကိုပါ ထည့်သွင်းပေးခြင်း
//                userDetails.getAuthorities().forEach(authority -> {
//                    if (authorities.stream().noneMatch(a -> a.getAuthority().equals(authority.getAuthority()))) {
//                        authorities.add(new SimpleGrantedAuthority(authority.getAuthority()));
//                    }
//                });
//
//                UsernamePasswordAuthenticationToken authToken =
//                        new UsernamePasswordAuthenticationToken(
//                                userDetails, 
//                                null, 
//                                authorities 
//                        );
//
//                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
//                SecurityContextHolder.getContext().setAuthentication(authToken);
//                
//                log.debug("User [{}] authenticated with authorities: {}", username, authorities);
//            }
//        }
//        
//        filterChain.doFilter(request, response);
//    }
//}
package com.spring.config;

import com.spring.service.JwtService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthFilter extends OncePerRequestFilter {
    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) throws ServletException {
        String path = request.getServletPath();
        return path.startsWith("/api/v1/auth/") || path.startsWith("/uploads/");
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request, 
            HttpServletResponse response, 
            FilterChain filterChain
    ) throws ServletException, IOException {
        
        final String authHeader = request.getHeader("Authorization");
        
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }
        
        final String jwt = authHeader.substring(7);
        
        try {
            final String username = jwtService.extractUsername(jwt);

            if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                UserDetails userDetails = userDetailsService.loadUserByUsername(username);

                if (jwtService.isTokenValid(jwt, userDetails)) {
                    
                    List<String> permissions = jwtService.extractPermissions(jwt);
                    if (permissions == null) permissions = new ArrayList<>();
                    
                    List<SimpleGrantedAuthority> authorities = permissions.stream()
                            .map(SimpleGrantedAuthority::new)
                            .collect(Collectors.toList());

                    userDetails.getAuthorities().forEach(authority -> {
                        if (authorities.stream().noneMatch(a -> a.getAuthority().equals(authority.getAuthority()))) {
                            authorities.add(new SimpleGrantedAuthority(authority.getAuthority()));
                        }
                    });

                    UsernamePasswordAuthenticationToken authToken =
                            new UsernamePasswordAuthenticationToken(
                                    userDetails, 
                                    null, 
                                    authorities 
                            );

                    authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                    
                    log.debug("User [{}] authenticated with authorities: {}", username, authorities);
                }
            }
            filterChain.doFilter(request, response);
            
        } catch (io.jsonwebtoken.ExpiredJwtException e) {
            // ✅ Token expired - send 401 to frontend
            log.warn("JWT token expired: {}", e.getMessage());
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.getWriter().write("{\"message\": \"Token expired\"}");
            return;
            
        } catch (Exception e) {
            log.warn("JWT authentication error: {}", e.getMessage());
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.getWriter().write("{\"message\": \"Invalid token\"}");
            return;
        }
    }
}