package de.friendsduel.protocol;

public record LeaderboardEntryView(int place, String nickname, int won, int played, int winRate) {}
