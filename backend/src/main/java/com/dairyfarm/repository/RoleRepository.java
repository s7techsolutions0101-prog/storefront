package com.dairyfarm.repository;

import com.dairyfarm.entity.Role;
import com.dairyfarm.entity.RoleName;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoleRepository extends JpaRepository<Role, Long> {
    Optional<Role> findByName(RoleName name);
}
