package de.friendsduel.stats;

import java.time.LocalDate;

/** The rooms opened on a day and the most people who had a seat in each of them, added up. */
public record UsageDay(LocalDate day, int rooms, int players) {}
