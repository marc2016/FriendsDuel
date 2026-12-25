package de.friendsduel.round.picturewhispers;

import de.friendsduel.whisper.WhisperCatalog;
import de.friendsduel.whisper.WhisperPack;
import de.friendsduel.whisper.WhisperSentence;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

final class PlannedWhisperCatalog implements WhisperCatalog {

  private List<WhisperPack> packs = List.of();
  private List<WhisperSentence> sentences = List.of();
  Optional<String> pickedPack = Optional.empty();
  final List<String> markedAsOffered = new ArrayList<>();

  void names(WhisperPack... packs) {
    this.packs = List.of(packs);
  }

  void holds(List<String> texts) {
    sentences =
        texts.stream().map(text -> new WhisperSentence("id of " + text, "tiere", text)).toList();
  }

  @Override
  public List<WhisperPack> packs() {
    return packs.stream().filter(pack -> pack.selectableSentences() > 0).toList();
  }

  @Override
  public List<WhisperPack> allPacks() {
    return packs;
  }

  @Override
  public List<WhisperSentence> pick(Optional<String> pack, int count) {
    pickedPack = pack;
    return sentences.stream().limit(count).toList();
  }

  @Override
  public void markOffered(String sentenceId) {
    markedAsOffered.add(sentenceId);
  }
}
