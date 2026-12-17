package de.friendsduel.round.majoritygame;

import java.util.List;

record AnswerGroup(int number, String name, List<PlayerAnswer> members) {

  AnswerGroup {
    members = List.copyOf(members);
  }
}
