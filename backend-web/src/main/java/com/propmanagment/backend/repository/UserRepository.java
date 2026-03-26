package com.propmanagment.backend.repository;

import com.propmanagment.backend.model.User;
import com.propmanagment.backend.model.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    boolean existsByEmail(String email);
    Optional<User> findByEmail(String email);
    List<User> findByCreatedAtAfter(LocalDateTime dateTime);
    long countByRole(Role role);
}