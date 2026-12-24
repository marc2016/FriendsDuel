package de.friendsduel.round.wordround;

import de.friendsduel.room.Nickname;

record Cell(
    int number,
    Nickname player,
    int category,
    String text,
    String group,
    CheckStatus status,
    int points) {

  boolean isValid() {
    return status != CheckStatus.REJECTED;
  }

  Cell checked(CheckStatus next) {
    return new Cell(number, player, category, text, group, next, points);
  }

  Cell scoring(int scored) {
    return new Cell(number, player, category, text, group, status, scored);
  }
}
