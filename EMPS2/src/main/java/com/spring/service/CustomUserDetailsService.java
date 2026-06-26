
package com.spring.service;

import com.spring.model.PermissionEntity;
import com.spring.model.UserEntity;
import com.spring.model.UserPrincipal;
import com.spring.repository.PermissionRepository;
import com.spring.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {
    private final UserRepository userRepository;
    private final PermissionRepository permissionRepository;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        UserEntity userEntity = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + email));
        
        List<PermissionEntity> permissions = new ArrayList<>();
        
        if (userEntity.getPosition() != null) {
            permissions = permissionRepository.findEffectivePermissionsNative(
                userEntity.getId(), 
                userEntity.getPosition().getId()
            );
        }
        
        return new UserPrincipal(userEntity, permissions);
    }
}