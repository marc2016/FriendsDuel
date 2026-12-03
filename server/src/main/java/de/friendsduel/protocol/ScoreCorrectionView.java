package de.friendsduel.protocol;

import de.friendsduel.room.Team;

public record ScoreCorrectionView(int roundNumber, Team team, int amount) {}
