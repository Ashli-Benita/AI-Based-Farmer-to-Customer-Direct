package com.farmlink.backend.dto;

import com.farmlink.backend.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Full name is required")
        @Size(max = 120, message = "Full name must be at most 120 characters")
        String fullName,

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^[0-9]{10,15}$", message = "Phone number must be 10 to 15 digits")
        String phone,

        @Email(message = "Please enter a valid email address")
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 6, max = 100, message = "Password must be at least 6 characters")
        String password,

        @NotNull(message = "Role is required")
        Role role,

        String preferredLanguage,

        // Farmer-specific fields
        String village,
        String taluk,
        String district,
        String primaryCrops,
        Boolean hasSmartphone,

        // Village Assistant-specific fields
        String assignedVillage,
        String assignedDistrict
) {
}
