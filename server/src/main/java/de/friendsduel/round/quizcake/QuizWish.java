package de.friendsduel.round.quizcake;

import de.friendsduel.room.Nickname;

/** A player would like this topic, named by its place among the offered ones. */
record QuizWish(Nickname player, int topic) {}
