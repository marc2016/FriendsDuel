package de.friendsduel.round.bluffgame;

import de.friendsduel.bluff.BluffMatcher;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.bluffgame.BallotAnswer.Kind;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Random;
import java.util.stream.IntStream;

/** Builds the answers to vote on from the truth, the bluffs and, where they are too few, decoys. */
final class BallotBuilder {

  static final int WRONG_ANSWERS = 4;

  private BallotBuilder() {}

  static List<BallotAnswer> build(
      String truth, List<PlayerBluff> bluffs, List<String> decoys, long seed, int question) {
    Random random = new Random(seed + question);
    List<Draft> wrong = merged(bluffs);
    if (wrong.size() < WRONG_ANSWERS) {
      List<String> shuffledDecoys = new ArrayList<>(decoys);
      Collections.shuffle(shuffledDecoys, random);
      List<String> bluffTexts = wrong.stream().map(Draft::text).toList();
      for (String decoy : shuffledDecoys) {
        if (wrong.size() >= WRONG_ANSWERS) {
          break;
        }
        if (!BluffMatcher.nearlyEqualToAny(decoy, bluffTexts)) {
          wrong.add(new Draft(decoy, Kind.DECOY, new ArrayList<>()));
        }
      }
    }
    List<Draft> all = new ArrayList<>(wrong);
    all.add(new Draft(truth, Kind.TRUTH, new ArrayList<>()));
    Collections.shuffle(all, random);
    return IntStream.range(0, all.size())
        .mapToObj(index -> {
          Draft draft = all.get(index);
          return new BallotAnswer(index + 1, draft.text(), draft.kind(), draft.authors());
        })
        .toList();
  }

  private static List<Draft> merged(List<PlayerBluff> bluffs) {
    List<Draft> merged = new ArrayList<>();
    bluffs.stream()
        .sorted(Comparator.comparing(PlayerBluff::at))
        .forEach(bluff ->
            merged.stream()
                .filter(draft -> BluffMatcher.nearlyEqual(draft.text(), bluff.text()))
                .findFirst()
                .ifPresentOrElse(
                    draft -> draft.authors().add(bluff.player()),
                    () ->
                        merged.add(
                            new Draft(
                                bluff.text(),
                                Kind.BLUFF,
                                new ArrayList<>(List.of(bluff.player()))))));
    return merged;
  }

  private record Draft(String text, Kind kind, List<Nickname> authors) {}
}
