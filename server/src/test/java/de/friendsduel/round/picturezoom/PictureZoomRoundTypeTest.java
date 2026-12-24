package de.friendsduel.round.picturezoom;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.picture.PictureCatalog;
import de.friendsduel.picture.PictureEntry;
import de.friendsduel.picture.PicturePack;
import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.picturezoom.PictureZoomEffect.PictureAnswerWrong;
import de.friendsduel.round.picturezoom.PictureZoomEffect.PictureBuzzed;
import de.friendsduel.round.picturezoom.PictureZoomEffect.PictureSolved;
import de.friendsduel.round.picturezoom.PictureZoomEffect.PictureUnsolved;
import de.friendsduel.round.picturezoom.commons.PictureImageTokens;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class PictureZoomRoundTypeTest {

  private static final Instant START = Instant.parse("2026-12-18T20:00:00Z");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DAVID = new Nickname("David");
  private static final Map<Team, List<Nickname>> TEAMS =
      Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DAVID));

  static PictureEntry picture(String id, String answer, String file) {
    return new PictureEntry(
        id,
        "tiere",
        answer,
        List.of(answer),
        List.of("Tier"),
        List.of("Stachelschwein"),
        "leicht",
        file,
        "Fotografin",
        "CC BY-SA 4.0",
        "https://creativecommons.org/licenses/by-sa/4.0",
        0.5,
        0.5);
  }

  private final List<PictureEntry> pictures =
      List.of(
          picture("pic-ti-0001", "Igel", "Igel.jpg"),
          picture("pic-ti-0002", "Fuchs", "Fuchs.jpg"),
          picture("pic-ti-0003", "Wolf", "Wolf.jpg"));
  private final List<String> shown = new ArrayList<>();
  private final List<String> preloaded = new ArrayList<>();
  private final Set<String> unloadable = new HashSet<>();

  private final PictureCatalog catalog =
      new PictureCatalog() {
        @Override
        public List<PicturePack> packs() {
          return allPacks();
        }

        @Override
        public List<PicturePack> allPacks() {
          return List.of(new PicturePack("tiere", "Tiere", pictures.size()));
        }

        @Override
        public List<PictureEntry> pick(Optional<String> pack, int count, Set<String> excluded) {
          return pictures.stream().limit(count).toList();
        }

        @Override
        public void markShown(String pictureId) {
          shown.add(pictureId);
        }
      };
  private final PictureImageTokens tokens = new PictureImageTokens();
  private final PictureZoomRoundType type =
      new PictureZoomRoundType(
          catalog,
          file -> !unloadable.contains(file),
          tokens,
          preloaded::addAll,
          image -> Optional.empty());

  private PictureZoom started(int count) {
    return type.start(
        new PictureZoomSettings(count, null, null, 25), new RoundStart(TEAMS, START, 7));
  }

  private PictureZoom zooming(int count) {
    return type.handle(started(count), new TimeUp(START.plusSeconds(3))).state();
  }

  private static Instant zoomAt(double seconds) {
    return START.plusSeconds(3).plusMillis((long) (seconds * 1000));
  }

  private RoundStep<PictureZoom> act(
      PictureZoom state, Nickname who, RoundAction action, String text, Instant at) {
    return type.handle(state, new PlayerActed(who, action, new RoundInput(text, null), at));
  }

  private PictureZoomView view(PictureZoom state) {
    return type.viewFor(state, new Viewer.Spectator());
  }

  @Test
  void theRoundStartsWithACountdownOfStage0AndMarksAndPreloadsItsPictures() {
    PictureZoom state = started(3);
    PictureZoomView view = view(state);

    assertThat(view.phase()).isEqualTo(ZoomPhase.COUNTDOWN);
    assertThat(view.stage()).isZero();
    assertThat(view.pictureNumber()).isEqualTo(1);
    assertThat(view.pictureCount()).isEqualTo(3);
    assertThat(view.imageUrl()).startsWith("/picture-images/");
    assertThat(view.nextImageUrl()).startsWith("/picture-images/");
    assertThat(type.allows(state, ANNA, RoundAction.BUZZ)).isFalse();
    assertThat(type.timeLimit(state).orElseThrow().end()).isEqualTo(START.plusSeconds(3));
    assertThat(shown).containsExactly("pic-ti-0001", "pic-ti-0002", "pic-ti-0003");
    assertThat(preloaded).containsExactly("Igel.jpg", "Fuchs.jpg", "Wolf.jpg");
  }

  @Test
  void afterTheCountdownThePictureZoomsOutStageByStageAndThePointsDrop() {
    PictureZoom state = zooming(3);
    assertThat(view(state).phase()).isEqualTo(ZoomPhase.ZOOMING);
    assertThat(view(state).pointsNow()).isEqualTo(50);
    assertThat(type.wakeUpAt(state)).contains(zoomAt(1.25));
    assertThat(type.allows(state, ANNA, RoundAction.BUZZ)).isTrue();

    state = type.handle(state, new WakeUp(zoomAt(1.25))).state();
    assertThat(view(state).stage()).isEqualTo(1);
    assertThat(view(state).pointsNow()).isEqualTo(48);

    state = type.handle(state, new WakeUp(zoomAt(25))).state();
    assertThat(view(state).phase()).isEqualTo(ZoomPhase.OVERTIME);
    assertThat(view(state).pointsNow()).isEqualTo(10);
    assertThat(view(state).nextImageUrl()).isNull();
    assertThat(type.wakeUpAt(state)).isEmpty();
    assertThat(type.timeLimit(state).orElseThrow().end()).isEqualTo(zoomAt(35));
  }

  @Test
  void nobodyRecognisesThePictureInTimeAndTheNextComesAfterTheResolution() {
    PictureZoom state = zooming(3);
    RoundStep<PictureZoom> step = type.handle(state, new TimeUp(zoomAt(35)));

    assertThat(step.effects()).containsExactly(new ForEveryone(new PictureUnsolved()));
    PictureZoomView resolved = view(step.state());
    assertThat(resolved.phase()).isEqualTo(ZoomPhase.RESOLVING);
    assertThat(resolved.solution().answer()).isEqualTo("Igel");
    assertThat(resolved.solution().solvedBy()).isNull();
    assertThat(resolved.solution().filePage())
        .isEqualTo("https://commons.wikimedia.org/wiki/File:Igel.jpg");

    PictureZoom next = type.handle(step.state(), new TimeUp(zoomAt(43))).state();
    assertThat(view(next).phase()).isEqualTo(ZoomPhase.COUNTDOWN);
    assertThat(view(next).pictureNumber()).isEqualTo(2);
  }

  @Test
  void theFirstBuzzerAnswersRightAndWinsThePointsOfTheStage() {
    PictureZoom state = type.handle(zooming(1), new WakeUp(zoomAt(5))).state();
    RoundStep<PictureZoom> buzz = act(state, CARLA, RoundAction.BUZZ, null, zoomAt(5.5));

    assertThat(buzz.effects())
        .containsExactly(new ForEveryone(new PictureBuzzed("Carla", Team.BLUE)));
    assertThat(view(buzz.state()).phase()).isEqualTo(ZoomPhase.ANSWERING);
    assertThat(view(buzz.state()).answering()).isEqualTo("Carla");
    assertThat(type.allows(buzz.state(), ANNA, RoundAction.BUZZ)).isFalse();
    assertThat(type.allows(buzz.state(), CARLA, RoundAction.ANSWER)).isTrue();
    assertThat(type.wakeUpAt(buzz.state())).isEmpty();

    RoundStep<PictureZoom> answer = act(buzz.state(), CARLA, RoundAction.ANSWER, "igel", zoomAt(8));
    assertThat(answer.effects())
        .containsExactly(new ForEveryone(new PictureSolved("Carla", Team.BLUE, 42)));
    assertThat(view(answer.state()).solution().points()).isEqualTo(42);
    assertThat(view(answer.state()).scores()).containsEntry(Team.BLUE, 42);

    PictureZoom over = type.handle(answer.state(), new TimeUp(zoomAt(16))).state();
    assertThat(type.pointsOnceOver(over)).contains(Map.of(Team.RED, 0, Team.BLUE, 42));
  }

  @Test
  void aWrongAnswerLocksThePlayerOutAndTheZoomGoesOnWhereItStood() {
    PictureZoom state = type.handle(zooming(1), new WakeUp(zoomAt(5))).state();
    PictureZoom answering = act(state, ANNA, RoundAction.BUZZ, null, zoomAt(5.5)).state();
    RoundStep<PictureZoom> wrong = act(answering, ANNA, RoundAction.ANSWER, "Tier", zoomAt(15.5));

    assertThat(wrong.effects())
        .containsExactly(new ForEveryone(new PictureAnswerWrong("Anna", "Tier", true)));
    PictureZoomView view = view(wrong.state());
    assertThat(view.phase()).isEqualTo(ZoomPhase.ZOOMING);
    assertThat(view.stage()).isEqualTo(4);
    assertThat(view.lockedOut()).containsExactly("Anna");
    assertThat(view.wrongAnswers())
        .extracting(PictureZoomView.PictureZoomGuess::tooGeneral)
        .containsExactly(true);
    assertThat(type.allows(wrong.state(), ANNA, RoundAction.BUZZ)).isFalse();
    assertThat(type.allows(wrong.state(), BEN, RoundAction.BUZZ)).isTrue();
    // 0.5 s of stage 4 had passed when Anna buzzed, so stage 5 comes 0.75 s after the answer.
    assertThat(type.wakeUpAt(wrong.state())).contains(zoomAt(16.25));
  }

  @Test
  void whenEveryoneIsLockedOutThePictureIsResolvedWithoutPoints() {
    PictureZoom state = zooming(1);
    for (Nickname player : List.of(ANNA, BEN, CARLA)) {
      state = act(state, player, RoundAction.BUZZ, null, zoomAt(1)).state();
      state = type.handle(state, new TimeUp(zoomAt(1))).state();
    }
    state = act(state, DAVID, RoundAction.BUZZ, null, zoomAt(1)).state();
    RoundStep<PictureZoom> last =
        act(state, DAVID, RoundAction.ANSWER, "Stachelschwein", zoomAt(2));

    assertThat(last.effects())
        .containsExactly(
            new ForEveryone(new PictureAnswerWrong("David", "Stachelschwein", false)),
            new ForEveryone(new PictureUnsolved()));
    assertThat(view(last.state()).phase()).isEqualTo(ZoomPhase.RESOLVING);
  }

  @Test
  void anAnswererWhoIsRemovedCountsAsTimedOut() {
    PictureZoom answering = act(zooming(1), ANNA, RoundAction.BUZZ, null, zoomAt(1)).state();
    PictureZoom after = type.handle(answering, new PlayerLeft(ANNA, zoomAt(2))).state();

    assertThat(view(after).phase()).isEqualTo(ZoomPhase.ZOOMING);
    assertThat(type.allows(after, ANNA, RoundAction.BUZZ)).isFalse();
  }

  @Test
  void aPictureThatCannotBeLoadedIsSkippedAndNotCounted() {
    unloadable.add("Igel.jpg");
    PictureZoom state = type.handle(started(3), new TimeUp(START.plusSeconds(3))).state();

    assertThat(view(state).phase()).isEqualTo(ZoomPhase.COUNTDOWN);
    assertThat(view(state).pictureNumber()).isEqualTo(1);
    assertThat(view(state).pictureCount()).isEqualTo(2);
  }

  @Test
  void withoutAnyLoadablePictureEveryoneSeesTheNoticeAndTheRoundEndsWithoutPoints() {
    unloadable.addAll(List.of("Igel.jpg", "Fuchs.jpg", "Wolf.jpg"));
    PictureZoom state = type.handle(started(3), new TimeUp(START.plusSeconds(3))).state();

    assertThat(view(state).phase()).isEqualTo(ZoomPhase.UNAVAILABLE);
    assertThat(type.timeLimit(state).orElseThrow().end()).isEqualTo(START.plusSeconds(8));
    PictureZoom over = type.handle(state, new TimeUp(START.plusSeconds(8))).state();
    assertThat(type.pointsOnceOver(over)).contains(Map.of());
  }

  @Test
  void beforeTheResolutionNoViewTellsTheAnswerTheFileOrTheAuthor() {
    var json = JsonMapper.builder().build();
    PictureZoom state = zooming(1);
    PictureZoom answering = act(state, ANNA, RoundAction.BUZZ, null, zoomAt(1)).state();
    for (PictureZoom hidden : List.of(started(1), state, answering)) {
      String seen = json.writeValueAsString(view(hidden));
      assertThat(seen).doesNotContain("Igel").doesNotContain("Fotografin").doesNotContain("CC BY");
      assertThat(json.writeValueAsString(type.viewFor(hidden, new Viewer.Player(ANNA, Team.RED))))
          .isEqualTo(seen);
    }
  }

  @Test
  void theStateSurvivesARestart() {
    var json = JsonMapper.builder().build();
    PictureZoom state =
        act(
                type.handle(zooming(2), new WakeUp(zoomAt(3))).state(),
                BEN,
                RoundAction.BUZZ,
                null,
                zoomAt(3))
            .state();
    state = act(state, BEN, RoundAction.ANSWER, "Schwein", zoomAt(4)).state();

    PictureZoom read = json.readValue(json.writeValueAsString(state), PictureZoom.class);

    assertThat(read).isEqualTo(state);
  }

  @Test
  void answersLongerThan60CharactersAreRejected() {
    PictureZoom answering = act(zooming(1), ANNA, RoundAction.BUZZ, null, zoomAt(1)).state();
    assertThatThrownBy(() ->
            type.checkInput(
                answering, ANNA, RoundAction.ANSWER, new RoundInput("x".repeat(61), null)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Die Antwort ist zu lang.");
  }

  @Test
  void anUnknownPackIsRejectedAndTheSettingsKeepTheirLimits() {
    assertThatThrownBy(() -> type.checkSettings(new PictureZoomSettings(5, "gibts-nicht", "X", 25)))
        .isInstanceOf(RejectionException.class);
    for (int[] wrong : new int[][] {{0, 25}, {11, 25}, {5, 14}, {5, 41}}) {
      assertThatThrownBy(() -> new PictureZoomSettings(wrong[0], null, null, wrong[1]))
          .isInstanceOf(RejectionException.class);
    }
  }

  @Test
  void aRoundWithoutPicturesIsOverAtOnce() {
    var empty =
        new PictureZoomRoundType(
            new PictureCatalog() {
              public List<PicturePack> packs() {
                return List.of();
              }

              public List<PicturePack> allPacks() {
                return List.of();
              }

              public List<PictureEntry> pick(Optional<String> p, int c, Set<String> e) {
                return List.of();
              }

              public void markShown(String id) {}
            },
            file -> true,
            tokens,
            files -> {},
            image -> Optional.empty());
    PictureZoom state = empty.start(empty.defaultSettings(), new RoundStart(TEAMS, START, 1));
    assertThat(empty.pointsOnceOver(state)).contains(Map.of());
    assertThat(empty.offered()).isFalse();
  }

  @Test
  void aBotBuzzesWhileThePictureZoomsAndThenAnswers() {
    PictureZoom state = zooming(1);
    var buzz = type.botMove(state, BEN, BotLevel.HARD).orElseThrow();
    assertThat(buzz.action()).isEqualTo(RoundAction.BUZZ);
    assertThat(buzz.at()).isAfter(zoomAt(0)).isBefore(zoomAt(25));

    PictureZoom answering = act(state, BEN, RoundAction.BUZZ, null, buzz.at()).state();
    var answer = type.botMove(answering, BEN, BotLevel.HARD).orElseThrow();
    assertThat(answer.action()).isEqualTo(RoundAction.ANSWER);
    assertThat(answer.input().text()).isIn("Igel", "Stachelschwein", "Tier");
    assertThat(type.botMove(answering, ANNA, BotLevel.HARD)).isEmpty();
    assertThat(type.botsCanPlay()).isTrue();
  }
}
