package de.friendsduel.music;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.random.RandomGenerator;
import java.util.stream.Stream;

/**
 * Picks songs by pack and difficulty, filling up from the same pack with other difficulties, then
 * from other packs with the difficulty, then from all others; within each group never played songs
 * come first in random order, then those played longest ago.
 */
public final class SongSelection {

  public record Candidate(Song song, Optional<Instant> lastPlayedAt) {}

  private SongSelection() {}

  public static List<Song> pick(
      List<Candidate> selectable,
      Optional<String> pack,
      Optional<String> difficulty,
      int count,
      Set<String> excluded,
      RandomGenerator random) {
    List<List<Candidate>> groups =
        List.of(new ArrayList<>(), new ArrayList<>(), new ArrayList<>(), new ArrayList<>());
    for (Candidate candidate : selectable) {
      if (excluded.contains(candidate.song().id())) {
        continue;
      }
      boolean ofPack = pack.map(candidate.song().pack()::equals).orElse(true);
      boolean ofDifficulty = difficulty.map(candidate.song().difficulty()::equals).orElse(true);
      int group = ofPack ? (ofDifficulty ? 0 : 1) : (ofDifficulty ? 2 : 3);
      groups.get(group).add(candidate);
    }
    return groups.stream().flatMap(group -> inOrder(group, random)).limit(count).toList();
  }

  private static Stream<Song> inOrder(List<Candidate> candidates, RandomGenerator random) {
    // Sorted before shuffling so that a fixed seed gives one order whatever order rows come in.
    List<Candidate> neverPlayed =
        new ArrayList<>(
            candidates.stream()
                .filter(candidate -> candidate.lastPlayedAt().isEmpty())
                .sorted(Comparator.comparing(candidate -> candidate.song().id()))
                .toList());
    Collections.shuffle(neverPlayed, random);
    Stream<Candidate> playedLongestAgoFirst =
        candidates.stream()
            .filter(candidate -> candidate.lastPlayedAt().isPresent())
            .sorted(Comparator.comparing(candidate -> candidate.lastPlayedAt().orElseThrow()));
    return Stream.concat(neverPlayed.stream(), playedLongestAgoFirst).map(Candidate::song);
  }
}
