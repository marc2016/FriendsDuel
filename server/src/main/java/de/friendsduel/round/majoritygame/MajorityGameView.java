package de.friendsduel.round.majoritygame;

import de.friendsduel.room.Team;
import de.friendsduel.round.SuspenseView;
import de.friendsduel.round.SuspenseView.UncoveredAnswer;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.majoritygame.MajorityPhase.Revealing;
import de.friendsduel.round.majoritygame.MajorityPhase.Suspense;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;

public record MajorityGameView(
    int questionNumber,
    int questionCount,
    @Nullable String question,
    List<MajorityGamePlayer> players,
    List<String> answered,
    @Nullable String ownAnswer,
    Map<Team, Integer> roundPoints,
    @Nullable SuspenseView suspense,
    @Nullable MajorityGameReveal reveal) {

  public record MajorityGamePlayer(String nickname, Team team) {}

  public record MajorityGameReveal(
      List<MajorityGameGroup> groups, Map<Team, Integer> points, @Nullable Integer selectedGroup) {}

  public record MajorityGameGroup(
      int number, String name, List<MajorityGameMember> members, boolean majority) {}

  public record MajorityGameMember(String nickname, Team team, String typed) {}

  static MajorityGameView of(MajorityGame round, Viewer viewer) {
    boolean withoutQuestions = round.questions().isEmpty();
    return new MajorityGameView(
        withoutQuestions ? 0 : round.current() + 1,
        round.questions().size(),
        withoutQuestions ? null : round.question().question(),
        playersOf(round),
        round.answers().stream().map(answer -> answer.player().value()).toList(),
        ownAnswerOf(round, viewer),
        round.roundPoints(),
        round.phase() instanceof Suspense suspense ? suspenseOf(round, suspense) : null,
        round.phase() instanceof Revealing revealing ? revealOf(round, revealing) : null);
  }

  private static List<MajorityGamePlayer> playersOf(MajorityGame round) {
    return Arrays.stream(Team.values())
        .flatMap(team ->
            round.participants().getOrDefault(team, List.of()).stream()
                .map(player -> new MajorityGamePlayer(player.value(), team)))
        .toList();
  }

  private static @Nullable String ownAnswerOf(MajorityGame round, Viewer viewer) {
    return viewer instanceof Viewer.Player player
        ? round.answerOf(player.nickname()).map(PlayerAnswer::text).orElse(null)
        : null;
  }

  private static SuspenseView suspenseOf(MajorityGame round, Suspense suspense) {
    return SuspenseView.of(
        suspense.timeLimit(),
        round.answers().stream()
            .map(answer ->
                new UncoveredAnswer(
                    answer.player().value(), round.teamOf(answer.player()), answer.text()))
            .toList());
  }

  private static MajorityGameReveal revealOf(MajorityGame round, Revealing revealing) {
    return new MajorityGameReveal(
        revealing.groups().stream()
            .map(group ->
                new MajorityGameGroup(
                    group.number(),
                    group.name(),
                    group.members().stream().map(member -> memberOf(round, member)).toList(),
                    revealing.score().majority().contains(group.number())))
            .toList(),
        revealing.score().points(),
        revealing.selectedGroup());
  }

  private static MajorityGameMember memberOf(MajorityGame round, PlayerAnswer member) {
    return new MajorityGameMember(
        member.player().value(), round.teamOf(member.player()), member.text());
  }
}
