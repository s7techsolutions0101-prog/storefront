package com.dairyfarm.mapper;

import com.dairyfarm.dto.AddressDto;
import com.dairyfarm.dto.UserDto;
import com.dairyfarm.entity.Address;
import com.dairyfarm.entity.User;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    public UserDto toDto(User user) {
        Address address = user.getAddress();
        return new UserDto(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.isEnabled(),
                user.getRoles().stream().map(role -> role.getName().name()).collect(Collectors.toSet()),
                address == null ? null : new AddressDto(address.getLine1(), address.getCity(), address.getState(), address.getPostalCode()),
                user.getCreatedAt());
    }
}
