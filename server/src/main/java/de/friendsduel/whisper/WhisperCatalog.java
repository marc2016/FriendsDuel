package de.friendsduel.whisper;

import java.util.List;
import java.util.Optional;

public interface WhisperCatalog {

  List<WhisperPack> packs();

  // Also packs without a selectable sentence, so that settings naming them stay readable.
  List<WhisperPack> allPacks();

  List<WhisperSentence> pick(Optional<String> pack, int count);

  void markOffered(String sentenceId);
}
