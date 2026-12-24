package de.friendsduel.round.picturewhispers;

import java.util.List;

public record PictureWhispersChoices(List<PictureWhispersChoicePack> packs) {

  public record PictureWhispersChoicePack(String id, String name, boolean hasSentences) {}
}
