package de.friendsduel.round.musicquiz.deezer;

/** Deezer did not answer, answered with an error or is over its quota. */
public final class DeezerUnreachable extends RuntimeException {

  private static final long serialVersionUID = 1L;

  DeezerUnreachable(String message) {
    super(message);
  }

  DeezerUnreachable(String message, Throwable cause) {
    super(message, cause);
  }
}
