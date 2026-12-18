package de.friendsduel.protocol;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Team;
import org.jspecify.annotations.Nullable;

/** The room admin brings in a bot; without a team it joins the smaller one. */
public record AddBot(BotLevel level, @Nullable Team team) implements ClientMessage {}
