package de.friendsduel.round.picturewhispers;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.picturewhispers.WhisperPhase.Choosing;
import de.friendsduel.round.picturewhispers.WhisperPhase.Over;
import de.friendsduel.round.picturewhispers.WhisperPhase.Passing;
import de.friendsduel.round.picturewhispers.WhisperPhase.Result;
import de.friendsduel.round.picturewhispers.WhisperPhase.Showing;
import de.friendsduel.round.picturewhispers.WhisperPhase.Voting;
import de.friendsduel.round.picturewhispers.WhisperStep.Drawing;
import de.friendsduel.round.picturewhispers.WhisperStep.Text;
import java.util.List;
import java.util.Optional;
import java.util.stream.IntStream;
import org.jspecify.annotations.Nullable;

/**
 * What a device shows of a round. While the chains go round it tells everyone only who is done; the
 * offer and the task are those of the player who looks, and empty for everyone else.
 */
public record PictureWhispersView(
    PictureWhispersPhase phase,
    int passNumber,
    int passCount,
    List<PictureWhispersPlayer> players,
    List<String> done,
    @Nullable PictureWhispersOffer offer,
    @Nullable PictureWhispersTask task,
    @Nullable PictureWhispersChain chain) {

  public enum PictureWhispersPhase {
    CHOOSING,
    PASSING,
    SHOWING,
    VOTING,
    RESULT,
    OVER
  }

  public record PictureWhispersPlayer(String nickname, Team team) {}

  public record PictureWhispersOffer(List<String> sentences, @Nullable Integer chosen) {}

  // The last step is either a sentence to draw or strokes to describe; the own strokes or the own
  // text are what the player has done so far.
  public record PictureWhispersTask(
      String chainOf,
      int stepNumber,
      int stepCount,
      @Nullable String sentence,
      @Nullable List<String> strokes,
      List<String> ownStrokes,
      String ownText,
      boolean done) {}

  // How many steps there will be is no secret; the steps themselves come once they are shown.
  public record PictureWhispersChain(
      String owner,
      int number,
      int count,
      int stepCount,
      List<PictureWhispersShownStep> steps,
      @Nullable Integer ownStep,
      @Nullable Integer ownVote) {}

  // Either a sentence or strokes; the votes are missing until the vote is over.
  public record PictureWhispersShownStep(
      String player,
      Team team,
      @Nullable String sentence,
      @Nullable List<String> strokes,
      @Nullable Integer votes) {}

  static PictureWhispersView of(PictureWhispers state, Viewer viewer) {
    Optional<Nickname> you =
        viewer instanceof Viewer.Player player ? Optional.of(player.nickname()) : Optional.empty();
    return new PictureWhispersView(
        phaseOf(state.phase()),
        state.phase() instanceof Passing passing ? passing.number() : 0,
        state.passCount(),
        playersOf(state),
        playersDone(state).stream().filter(player -> !state.hasLeft(player)).toList(),
        you.flatMap(player -> offerOf(state, player)).orElse(null),
        you.flatMap(player -> taskOf(state, player)).orElse(null),
        chainOf(state, you).orElse(null));
  }

  private static Optional<PictureWhispersChain> chainOf(
      PictureWhispers state, Optional<Nickname> you) {
    return switch (state.phase()) {
      case Showing showing -> Optional.of(chainView(state, showing.chain(), showing.steps(), you));
      case Voting voting -> Optional.of(chainView(state, voting.chain(), Integer.MAX_VALUE, you));
      case Result result -> Optional.of(chainView(state, result.chain(), Integer.MAX_VALUE, you));
      case Choosing choosing -> Optional.empty();
      case Passing passing -> Optional.empty();
      case Over over -> Optional.empty();
    };
  }

  private static PictureWhispersChain chainView(
      PictureWhispers state, int index, int shown, Optional<Nickname> you) {
    WhisperChain chain = state.chains().get(index);
    return new PictureWhispersChain(
        chain.owner().value(),
        index + 1,
        state.chains().size(),
        chain.steps().size(),
        IntStream.rangeClosed(1, Math.min(shown, chain.steps().size()))
            .mapToObj(number -> stepView(state, index, number))
            .toList(),
        you.flatMap(chain::numberOfStepBy).filter(number -> number <= shown).orElse(null),
        you.flatMap(player -> state.voteOf(player, index)).orElse(null));
  }

  private static PictureWhispersShownStep stepView(PictureWhispers state, int chain, int number) {
    WhisperStep step = state.chains().get(chain).steps().get(number - 1);
    return new PictureWhispersShownStep(
        step.player().value(),
        state.teamOf(step.player()),
        step instanceof Text text ? text.text() : null,
        step instanceof Drawing drawing ? drawing.sheet().texts() : null,
        state.phase() instanceof Result ? state.votesFor(chain, number) : null);
  }

  private static List<String> playersDone(PictureWhispers state) {
    return switch (state.phase()) {
      case Choosing choosing -> choosing.playersDone();
      case Passing passing -> passing.playersDone();
      case Showing showing -> List.of();
      case Voting voting ->
          state.circle().stream()
              .filter(player -> !state.mayVoteIn(voting.chain(), player))
              .map(Nickname::value)
              .toList();
      case Result result -> List.of();
      case Over over -> List.of();
    };
  }

  private static List<PictureWhispersPlayer> playersOf(PictureWhispers state) {
    return List.of(Team.RED, Team.BLUE).stream()
        .flatMap(team ->
            state.teams().getOrDefault(team, List.of()).stream()
                .filter(player -> !state.left().contains(player))
                .map(player -> new PictureWhispersPlayer(player.value(), team)))
        .toList();
  }

  private static Optional<PictureWhispersTask> taskOf(PictureWhispers state, Nickname player) {
    return state.phase() instanceof Passing passing
        ? passing.taskOf(player).map(task -> taskView(state, task))
        : Optional.empty();
  }

  private static PictureWhispersTask taskView(PictureWhispers state, WhisperTask task) {
    WhisperChain chain = state.chains().get(task.chain());
    WhisperStep last = chain.steps().getLast();
    return new PictureWhispersTask(
        chain.owner().value(),
        chain.steps().size() + 1,
        state.passCount() + 1,
        last instanceof Text text ? text.text() : null,
        last instanceof Drawing drawing ? drawing.sheet().texts() : null,
        task.draft() instanceof Drawing own ? own.sheet().texts() : List.of(),
        task.draft() instanceof Text own ? own.text() : "",
        task.done());
  }

  private static PictureWhispersPhase phaseOf(WhisperPhase phase) {
    return switch (phase) {
      case Choosing choosing -> PictureWhispersPhase.CHOOSING;
      case Passing passing -> PictureWhispersPhase.PASSING;
      case Showing showing -> PictureWhispersPhase.SHOWING;
      case Voting voting -> PictureWhispersPhase.VOTING;
      case Result result -> PictureWhispersPhase.RESULT;
      case Over over -> PictureWhispersPhase.OVER;
    };
  }

  private static Optional<PictureWhispersOffer> offerOf(PictureWhispers state, Nickname player) {
    return state.phase() instanceof Choosing choosing
        ? choosing
            .offerOf(player)
            .map(offer -> new PictureWhispersOffer(offer.sentences(), offer.chosen()))
        : Optional.empty();
  }
}
