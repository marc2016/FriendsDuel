package de.friendsduel.round.taboo;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;

/** A planned turn: its place in the alternating order, the team and who explains. */
record TabooTurn(int slot, Team team, Nickname explainer) {}
