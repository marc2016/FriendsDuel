package de.friendsduel.round.picturezoom;

import java.util.List;

public record PictureZoomChoices(List<PictureZoomPack> packs) {

  public record PictureZoomPack(String id, String name, boolean hasPictures) {}
}
