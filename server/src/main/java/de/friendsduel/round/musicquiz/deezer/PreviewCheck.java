package de.friendsduel.round.musicquiz.deezer;

/** Whether Deezer has a preview for a song when a round starts. */
public sealed interface PreviewCheck {

  record Available(long trackId) implements PreviewCheck {}

  record Missing() implements PreviewCheck {}

  record Unreachable() implements PreviewCheck {}
}
