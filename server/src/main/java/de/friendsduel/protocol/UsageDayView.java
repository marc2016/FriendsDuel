package de.friendsduel.protocol;

/** One day, as in 2026-12-25: the rooms opened on it and the people who had a seat in them. */
public record UsageDayView(String day, int rooms, int players) {}
