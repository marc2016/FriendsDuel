package de.friendsduel.round.musicquiz;

import java.util.List;

public record MusicQuizChoices(List<MusicQuizChoicePack> packs) {

  public record MusicQuizChoicePack(String id, String name, boolean hasSongs) {}
}
