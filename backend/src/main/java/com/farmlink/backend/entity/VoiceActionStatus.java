package com.farmlink.backend.entity;

/**
 * Mirrors the `action_status` ENUM in the `voice_sessions` table.
 */
public enum VoiceActionStatus {
    PARSED,
    AWAITING_CONFIRMATION,
    CONFIRMED_SAVED,
    CANCELLED,
    FAILED
}
