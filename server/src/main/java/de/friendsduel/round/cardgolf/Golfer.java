package de.friendsduel.round.cardgolf;

import de.friendsduel.room.Nickname;
import java.time.Instant;

/**
 * A player on the current hole.
 *
 * @param since when the ball came to lie here
 */
record Golfer(Nickname player, Field ball, int strokes, Hand hand, State state, Instant since) {

  enum State {
    PLAYING,
    HOLED,
    /** Too many strokes or too little time: the hole counts with the most strokes. */
    PICKED_UP
  }

  boolean isPlaying() {
    return state == State.PLAYING;
  }

  Golfer teeingOff(Course course, Instant at) {
    return new Golfer(player, course.tee(), 0, hand, State.PLAYING, at);
  }

  Golfer struck(Stroke stroke, Course course, Hand next, Instant at) {
    int played = strokes + 1;
    State now =
        stroke.to().equals(course.cup())
            ? State.HOLED
            : played >= course.mostStrokes() ? State.PICKED_UP : State.PLAYING;
    return new Golfer(player, stroke.to(), played, next, now, at);
  }

  Golfer pickedUpUnlessDone(Course course) {
    return isPlaying()
        ? new Golfer(player, ball, course.mostStrokes(), hand, State.PICKED_UP, since)
        : this;
  }
}
