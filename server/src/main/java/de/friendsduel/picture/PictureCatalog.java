package de.friendsduel.picture;

import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface PictureCatalog {

  /** The packs with at least one selectable picture, in their fixed order. */
  List<PicturePack> packs();

  /** All packs, also those without a selectable picture, in their fixed order. */
  List<PicturePack> allPacks();

  List<PictureEntry> pick(Optional<String> pack, int count, Set<String> excluded);

  void markShown(String pictureId);
}
