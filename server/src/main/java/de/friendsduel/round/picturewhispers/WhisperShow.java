package de.friendsduel.round.picturewhispers;

import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.picturewhispers.PictureWhispersEffect.PictureWhispersStepShown;
import de.friendsduel.round.picturewhispers.PictureWhispersEffect.PictureWhispersVotesShown;
import de.friendsduel.round.picturewhispers.WhisperPhase.Over;
import de.friendsduel.round.picturewhispers.WhisperPhase.Result;
import de.friendsduel.round.picturewhispers.WhisperPhase.Showing;
import de.friendsduel.round.picturewhispers.WhisperPhase.Voting;
import de.friendsduel.round.picturewhispers.WhisperStep.Drawing;
import de.friendsduel.round.picturewhispers.WhisperStep.Text;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.stream.IntStream;

/**
 * Shows the chains one after the other once they have gone round: step by step, then the vote, then
 * its result.
 */
final class WhisperShow {

  private static final Duration SENTENCE_STANDS = Duration.ofSeconds(3);
  private static final Duration DRAWING_STANDS = Duration.ofSeconds(4);
  private static final Duration TIME_TO_VOTE = Duration.ofSeconds(20);
  private static final Duration RESULT_STANDS = Duration.ofSeconds(6);

  private WhisperShow() {}

  static RoundStep<PictureWhispers> chain(PictureWhispers state, int chain, Instant at) {
    return chain < state.chains().size()
        ? step(state, chain, 1, at)
        : RoundStep.withoutEffects(state.in(new Over()));
  }

  static RoundStep<PictureWhispers> next(PictureWhispers state, Showing showing, Instant at) {
    int chain = showing.chain();
    if (showing.steps() < state.chains().get(chain).steps().size()) {
      return step(state, chain, showing.steps() + 1, at);
    }
    PictureWhispers voting = state.in(new Voting(chain, new TimeLimit(at, at.plus(TIME_TO_VOTE))));
    return voting.awaitsNobody() ? result(state, chain, at) : RoundStep.withoutEffects(voting);
  }

  static RoundStep<PictureWhispers> result(PictureWhispers state, int chain, Instant at) {
    return new RoundStep<>(
        state.in(new Result(chain, new TimeLimit(at, at.plus(RESULT_STANDS)))),
        List.of(new ForEveryone(new PictureWhispersVotesShown(winnersOf(state, chain)))));
  }

  private static List<String> winnersOf(PictureWhispers state, int chain) {
    List<WhisperStep> steps = state.chains().get(chain).steps();
    int most =
        IntStream.rangeClosed(1, steps.size())
            .map(step -> state.votesFor(chain, step))
            .max()
            .orElse(0);
    return IntStream.rangeClosed(1, steps.size())
        .filter(step -> most > 0 && state.votesFor(chain, step) == most)
        .mapToObj(step -> steps.get(step - 1).player().value())
        .toList();
  }

  private static RoundStep<PictureWhispers> step(
      PictureWhispers state, int chain, int number, Instant at) {
    Duration stands =
        switch (state.chains().get(chain).steps().get(number - 1)) {
          case Text text -> SENTENCE_STANDS;
          case Drawing drawing -> DRAWING_STANDS;
        };
    return new RoundStep<>(
        state.in(new Showing(chain, number, at.plus(stands))),
        List.of(new ForEveryone(new PictureWhispersStepShown(number))));
  }
}
