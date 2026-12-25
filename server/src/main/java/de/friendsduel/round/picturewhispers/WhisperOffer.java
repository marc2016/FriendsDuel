package de.friendsduel.round.picturewhispers;

import de.friendsduel.room.Nickname;
import de.friendsduel.round.CatalogEntry;
import de.friendsduel.round.picturewhispers.WhisperStep.Text;
import java.util.List;
import java.util.stream.IntStream;
import org.jspecify.annotations.Nullable;

/** The start sentences a player may choose from, and the number of the chosen one from 1 on. */
record WhisperOffer(
    Nickname player,
    List<String> sentences,
    @Nullable Integer chosen,
    // The ids of the sentences in the catalog; empty in offers saved before there were reports.
    List<String> ids) {

  WhisperOffer {
    sentences = List.copyOf(sentences);
    ids = ids == null ? List.of() : List.copyOf(ids);
  }

  WhisperOffer withChoice(int number) {
    return new WhisperOffer(player, sentences, number, ids);
  }

  List<CatalogEntry> entries() {
    return IntStream.range(0, ids.size())
        .mapToObj(place -> new CatalogEntry(ids.get(place), sentences.get(place)))
        .toList();
  }

  WhisperChain chain() {
    int place = chosen == null ? 0 : chosen - 1;
    return new WhisperChain(
        List.of(new Text(player, sentences.get(place))), ids.isEmpty() ? null : ids.get(place));
  }
}
