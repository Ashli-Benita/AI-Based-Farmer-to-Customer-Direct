package com.farmlink.backend.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AssistedFarmerRequest(
        @NotBlank(message = "Farmer full name is required")
        @Size(max = 120, message = "Full name must be at most 120 characters")
        String fullName,

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^[0-9]{10,15}$", message = "Phone number must be 10 to 15 digits")
        String phone,

        @NotBlank(message = "Village is required")
        @Size(max = 120, message = "Village must be at most 120 characters")
        String village,

        @Size(max = 120, message = "Taluk must be at most 120 characters")
        String taluk,

        @NotBlank(message = "District is required")
        @Size(max = 120, message = "District must be at most 120 characters")
        String district,

        @Size(max = 255, message = "Primary crops must be at most 255 characters")
        String primaryCrops,

        boolean hasSmartphone,

        @AssertTrue(message = "Farmer consent confirmation is required before registration.")
        boolean consentGiven
) {
}
