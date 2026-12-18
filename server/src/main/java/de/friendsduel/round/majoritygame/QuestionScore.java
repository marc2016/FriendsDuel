package de.friendsduel.round.majoritygame;

import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;

record QuestionScore(List<Integer> majority, Map<Team, Integer> points) {}
