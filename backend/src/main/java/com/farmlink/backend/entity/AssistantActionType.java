package com.farmlink.backend.entity;

/**
 * Mirrors `action_type` ENUM in the `assistant_actions` audit log table.
 */
public enum AssistantActionType {
    REGISTER_FARMER,
    CREATE_LISTING,
    UPDATE_LISTING,
    UPDATE_AVAILABILITY
}
