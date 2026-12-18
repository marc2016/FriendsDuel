package de.friendsduel.round.musicquiz;

import de.friendsduel.music.SongRules;
import de.friendsduel.room.RejectionException;
import org.jspecify.annotations.Nullable;

public record MusicQuizSettings(
    int songs,
    @Nullable String pack,
    @Nullable String packName,
    @Nullable String difficulty,
    MusicQuizAnswers answers,
    MusicQuizSound sound) {

  public MusicQuizSettings {
    if (songs < 1 || songs > 10) {
      throw new RejectionException("Eine Runde hat 1 bis 10 Lieder.");
    }
    if (pack == null && packName != null) {
      throw new RejectionException("Dieses Paket gibt es nicht.");
    }
    if (difficulty != null && !SongRules.DIFFICULTIES.contains(difficulty)) {
      throw new RejectionException("Die Schwierigkeit ist leicht, mittel, schwer oder gemischt.");
    }
    if (answers == null) {
      throw new RejectionException("Bitte wähle, ob nur der Titel oder auch der Interpret zählt.");
    }
    if (sound == null) {
      throw new RejectionException("Bitte wähle, wo der Ton spielt.");
    }
  }
}
