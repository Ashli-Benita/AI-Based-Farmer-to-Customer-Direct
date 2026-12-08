package com.farmlink.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record VoiceParseRequest(
        @NotBlank(message = "Voice transcript text is required")
        @Size(max = 500, message = "Transcript must be at most 500 characters")
        String transcriptText,

        @Size(max = 15, message = "Language code must be at most 15 characters")
        String languageCode
) {
}
