package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.TestDatabase;
import de.friendsduel.room.Avatar;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Player;
import de.friendsduel.room.Room;
import de.friendsduel.room.RoomLook;
import de.friendsduel.room.SavedRoom;
import de.friendsduel.room.Team;
import de.friendsduel.round.GameLevel;
import de.friendsduel.round.Lineup;
import de.friendsduel.round.Round;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStarter;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypePresentation;
import de.friendsduel.round.RoundTypes;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.surveyboard.SurveyBoardRoundTypes;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.jdbc.core.simple.JdbcClient;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ObjectNode;

class PostgresRoomStoreTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final TimedRound TIMED_ROUND = new TimedRound();
  private static final RoundType<?, ?> SURVEY_BOARD =
      SurveyBoardRoundTypes.offeringTheMorningQuestion();
  private static final RoundTypes ROUND_TYPES =
      new RoundTypes(List.of(TIMED_ROUND, SURVEY_BOARD), JSON);
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");

  private final JdbcClient jdbc =
      JdbcClient.create(TestDatabase.createFresh().migratedDataSource());
  private final PostgresRoomStore store = new PostgresRoomStore(jdbc, JSON, ROUND_TYPES);

  @Test
  void aSavedRoomWithARunningRoundComesBackAsItWasSaved() {
    Instant savedAt = Instant.parse("2026-11-28T20:00:08Z");
    Room room = roomInARunningRound(savedAt);

    store.save(room, savedAt);

    assertThat(store.all()).containsExactly(new SavedRoom(room, savedAt));
  }

  @Test
  void aRoomOnTheCardBeforeItsFirstRoundComesBackWithoutARoundAndWithWhoHasAccepted() {
    Instant start = Instant.parse("2026-11-28T20:00:00Z");
    Room room =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .withPlaylistEntryAddedBy(
                ANNA, "surveyBoard", ROUND_TYPES.defaultSettingsOf(SURVEY_BOARD))
            .startedBy(ANNA, start, 7, ROUND_TYPES)
            .withReadyDeclaredBy(BEN, start.plusSeconds(4), ROUND_TYPES);
    Instant savedAt = start.plusSeconds(5);

    store.save(room, savedAt);

    assertThat(store.all()).containsExactly(new SavedRoom(room, savedAt));
  }

  @Test
  void aRoomInTeamPlayOfASurveyBoardComesBackWithTheSameBoardPotStrikesAndCorrectionPoint() {
    Instant start = Instant.parse("2026-11-28T20:00:00Z");
    Room room =
        acted(
            acted(
                acted(
                    Room.openedBy("ABCDE", ANNA, Team.RED)
                        .joinedBy(BEN, Team.BLUE)
                        .withPlaylistEntryAddedBy(
                            ANNA, "surveyBoard", ROUND_TYPES.defaultSettingsOf(SURVEY_BOARD))
                        .startedBy(ANNA, start, 7, ROUND_TYPES)
                        .withNextRoundStartedBy(ANNA, start, ROUND_TYPES)
                        .withRoundWakeUpIfDue(start.plusSeconds(4))
                        .room(),
                    RoundAction.BUZZ,
                    null,
                    start.plusSeconds(5)),
                RoundAction.ANSWER,
                "Schlummertaste",
                start.plusSeconds(8)),
            RoundAction.ANSWER,
            "Fahrrad fahren",
            start.plusSeconds(15));
    assertThat(room.allows(ANNA, RoundAction.ACCEPT_ANSWER)).isTrue();
    Instant savedAt = start.plusSeconds(20);

    store.save(room, savedAt);

    assertThat(store.all()).containsExactly(new SavedRoom(room, savedAt));
  }

  private static Room acted(Room room, RoundAction action, @Nullable String text, Instant at) {
    return room.withRoundActionBy(ANNA, action, new RoundInput(text, null), at)
        .room()
        .withRoundWakeUpIfDue(at.plusSeconds(3))
        .room();
  }

  @Test
  void aRoomSavedAgainComesBackAsItWasSavedLast() {
    Instant savedFirstAt = Instant.parse("2026-11-28T20:00:08Z");
    Instant savedAgainAt = Instant.parse("2026-11-28T20:00:09Z");
    Room room = Room.openedBy("ABCDE", ANNA, Team.RED);
    store.save(room, savedFirstAt);
    Room joined = room.joinedBy(BEN, Team.BLUE);

    store.save(joined, savedAgainAt);

    assertThat(store.all()).containsExactly(new SavedRoom(joined, savedAgainAt));
  }

  @Test
  void aDeletedRoomIsNoLongerAmongTheSavedRooms() {
    Instant savedAt = Instant.parse("2026-11-28T20:00:08Z");
    store.save(Room.openedBy("ABCDE", ANNA, Team.RED), savedAt);
    Room kept = Room.openedBy("FGHJK", BEN, Team.BLUE);
    store.save(kept, savedAt);

    store.delete("ABCDE");

    assertThat(store.all()).containsExactly(new SavedRoom(kept, savedAt));
  }

  @Test
  void aRoomWhoseRoundTypeIsNoLongerOfferedIsLeftOutOfTheSavedRooms() {
    Instant savedAt = Instant.parse("2026-11-28T20:00:08Z");
    store.save(roomInARunningRound(savedAt), savedAt);
    Room lobby = Room.openedBy("FGHJK", BEN, Team.BLUE);
    store.save(lobby, savedAt);

    var storeWithoutTheRoundType =
        new PostgresRoomStore(jdbc, JSON, new RoundTypes(List.of(), JSON));

    assertThat(storeWithoutTheRoundType.all()).containsExactly(new SavedRoom(lobby, savedAt));
  }

  @Test
  void holdsTheCodeOfASavedRoomWhoseRoundTypeIsNoLongerOfferedButNotOfADeletedOne() {
    Instant savedAt = Instant.parse("2026-11-28T20:00:08Z");
    store.save(roomInARunningRound(savedAt), savedAt);
    store.save(Room.openedBy("FGHJK", BEN, Team.BLUE), savedAt);
    store.delete("FGHJK");

    var storeWithoutTheRoundType =
        new PostgresRoomStore(jdbc, JSON, new RoundTypes(List.of(), JSON));

    assertThat(storeWithoutTheRoundType.holds("ABCDE")).isTrue();
    assertThat(storeWithoutTheRoundType.holds("FGHJK")).isFalse();
  }

  @Test
  void aRoomSavedPausedBeforePausesKeptTheirCauseComesBackPaused() {
    Instant savedAt = Instant.parse("2026-11-28T20:00:08Z");
    store.save(roomInARunningRound(savedAt), savedAt);
    ObjectNode saved = (ObjectNode) JSON.readTree(savedJsonOf("ABCDE"));
    ((ObjectNode) saved.at("/room/match/pauses"))
        .retain("pausedSince", "timeShift", "resumedWithout", "turnEndsOnResume");
    jdbc.sql("UPDATE rooms SET saved = CAST(? AS jsonb) WHERE code = ?")
        .params(JSON.writeValueAsString(saved), "ABCDE")
        .update();

    assertThat(store.all())
        .singleElement()
        .satisfies(restored -> {
          assertThat(restored.room().code()).isEqualTo("ABCDE");
          assertThat(restored.room().isPaused()).isTrue();
        });
  }

  @Test
  void aRoomSavedPausedBeforePausesKeptTheirGreetingsComesBackWithoutGreetings() {
    Instant savedAt = Instant.parse("2026-11-28T20:00:08Z");
    store.save(roomInARunningRound(savedAt), savedAt);
    ObjectNode saved = (ObjectNode) JSON.readTree(savedJsonOf("ABCDE"));
    ((ObjectNode) saved.at("/room/match/pauses")).remove("greetings");
    jdbc.sql("UPDATE rooms SET saved = CAST(? AS jsonb) WHERE code = ?")
        .params(JSON.writeValueAsString(saved), "ABCDE")
        .update();

    assertThat(store.all())
        .singleElement()
        .satisfies(restored -> assertThat(restored.room().match().pauses().greetings()).isEmpty());
  }

  @Test
  void aRoomInTheAnimatedLookComesBackInTheAnimatedLook() {
    Instant savedAt = Instant.parse("2026-11-28T20:00:08Z");
    store.save(
        Room.openedBy("ABCDE", ANNA, Team.RED).withLookSetBy(ANNA, RoomLook.ANIMATED), savedAt);

    assertThat(store.all())
        .singleElement()
        .satisfies(restored -> assertThat(restored.room().look()).isEqualTo(RoomLook.ANIMATED));
  }

  @Test
  void aRoomSavedBeforeRoomsKeptTheirNumberOfPlacesComesBackWithTwelvePlaces() {
    Instant savedAt = Instant.parse("2026-11-28T20:00:08Z");
    store.save(Room.openedBy("ABCDE", ANNA, Team.RED), savedAt);
    ObjectNode saved = (ObjectNode) JSON.readTree(savedJsonOf("ABCDE"));
    ((ObjectNode) saved.get("room")).remove("maxPlayers");
    jdbc.sql("UPDATE rooms SET saved = CAST(? AS jsonb) WHERE code = ?")
        .params(JSON.writeValueAsString(saved), "ABCDE")
        .update();

    assertThat(store.all())
        .singleElement()
        .satisfies(restored -> assertThat(restored.room().maxPlayers()).isEqualTo(12));
  }

  @Test
  void aRoomSavedBeforeThereWereLooksComesBackWithTheLookPixel() {
    Instant savedAt = Instant.parse("2026-11-28T20:00:08Z");
    store.save(Room.openedBy("ABCDE", ANNA, Team.RED), savedAt);
    ObjectNode saved = (ObjectNode) JSON.readTree(savedJsonOf("ABCDE"));
    ((ObjectNode) saved.get("room")).remove("look");
    jdbc.sql("UPDATE rooms SET saved = CAST(? AS jsonb) WHERE code = ?")
        .params(JSON.writeValueAsString(saved), "ABCDE")
        .update();

    assertThat(store.all())
        .singleElement()
        .satisfies(restored -> assertThat(restored.room().look()).isEqualTo(RoomLook.PIXEL));
  }

  @ParameterizedTest
  @ValueSource(strings = {"primetime", "comic-pop", "retro"})
  void aRoomSavedWithALookNoLongerOfferedComesBackWithTheLookPixel(String look) {
    Instant savedAt = Instant.parse("2026-11-28T20:00:08Z");
    store.save(Room.openedBy("ABCDE", ANNA, Team.RED), savedAt);
    ObjectNode saved = (ObjectNode) JSON.readTree(savedJsonOf("ABCDE"));
    ((ObjectNode) saved.get("room")).put("look", look);
    jdbc.sql("UPDATE rooms SET saved = CAST(? AS jsonb) WHERE code = ?")
        .params(JSON.writeValueAsString(saved), "ABCDE")
        .update();

    assertThat(store.all())
        .singleElement()
        .satisfies(restored -> assertThat(restored.room().look()).isEqualTo(RoomLook.PIXEL));
  }

  @Test
  void aRoomSavedBeforeEveningsKeptTheirRoundsAndCorrectionsComesBackWithoutAny() {
    Instant savedAt = Instant.parse("2026-11-28T20:00:08Z");
    store.save(roomInARunningRound(savedAt), savedAt);
    ObjectNode saved = (ObjectNode) JSON.readTree(savedJsonOf("ABCDE"));
    ((ObjectNode) saved.at("/room/match")).remove(List.of("tallies", "corrections"));
    jdbc.sql("UPDATE rooms SET saved = CAST(? AS jsonb) WHERE code = ?")
        .params(JSON.writeValueAsString(saved), "ABCDE")
        .update();

    assertThat(store.all())
        .singleElement()
        .satisfies(restored -> {
          assertThat(restored.room().match().tallies()).isEmpty();
          assertThat(restored.room().match().corrections()).isEmpty();
        });
  }

  @Test
  void anEveningSavedBeforeEveningsHadAnIdComesBackWithoutOne() {
    Instant savedAt = Instant.parse("2026-11-28T20:00:08Z");
    store.save(roomInARunningRound(savedAt), savedAt);
    ObjectNode saved = (ObjectNode) JSON.readTree(savedJsonOf("ABCDE"));
    ((ObjectNode) saved.at("/room/match")).remove("evening");
    jdbc.sql("UPDATE rooms SET saved = CAST(? AS jsonb) WHERE code = ?")
        .params(JSON.writeValueAsString(saved), "ABCDE")
        .update();

    assertThat(store.all().getFirst().room().match().evening()).isNull();
  }

  @Test
  void aRoomSavedBeforeThereWereFiguresComesBackWithTheSameFallbackFiguresOnEveryLoad() {
    Instant savedAt = Instant.parse("2026-11-28T20:00:08Z");
    store.save(Room.openedBy("ABCDE", ANNA, Team.RED).joinedBy(BEN, Team.BLUE), savedAt);
    ObjectNode saved = (ObjectNode) JSON.readTree(savedJsonOf("ABCDE"));
    saved.at("/room/players").forEach(player -> ((ObjectNode) player).remove("avatar"));
    jdbc.sql("UPDATE rooms SET saved = CAST(? AS jsonb) WHERE code = ?")
        .params(JSON.writeValueAsString(saved), "ABCDE")
        .update();

    List<Avatar> firstLoad = figuresIn(store.all());
    List<Avatar> secondLoad = figuresIn(store.all());

    assertThat(firstLoad).containsExactly(Avatar.fallbackFor(ANNA), Avatar.fallbackFor(BEN));
    assertThat(secondLoad).isEqualTo(firstLoad);
  }

  @Test
  void aSeatLinkedToAnAccountComesBackLinkedToIt() {
    Instant savedAt = Instant.parse("2026-11-28T20:00:08Z");
    UUID accountOfBen = UUID.fromString("00000000-0000-0000-0000-00000000000b");
    Room room = Room.openedBy("ABCDE", ANNA, Team.RED).joinedBy(BEN, Team.BLUE, null, accountOfBen);

    store.save(room, savedAt);

    assertThat(store.all().getFirst().room().players())
        .extracting(Player::account)
        .containsExactly(null, accountOfBen);
  }

  @Test
  void aRoomSavedBeforeThereWereAccountsComesBackWithGuestSeats() {
    Instant savedAt = Instant.parse("2026-11-28T20:00:08Z");
    UUID accountOfBen = UUID.fromString("00000000-0000-0000-0000-00000000000b");
    store.save(
        Room.openedBy("ABCDE", ANNA, Team.RED).joinedBy(BEN, Team.BLUE, null, accountOfBen),
        savedAt);
    ObjectNode saved = (ObjectNode) JSON.readTree(savedJsonOf("ABCDE"));
    saved.at("/room/players").forEach(player -> ((ObjectNode) player).remove("account"));
    jdbc.sql("UPDATE rooms SET saved = CAST(? AS jsonb) WHERE code = ?")
        .params(JSON.writeValueAsString(saved), "ABCDE")
        .update();

    assertThat(store.all().getFirst().room().players())
        .extracting(Player::account)
        .containsExactly(null, null);
  }

  private static List<Avatar> figuresIn(List<SavedRoom> savedRooms) {
    return savedRooms.getFirst().room().players().stream().map(Player::avatar).toList();
  }

  private String savedJsonOf(String code) {
    return jdbc.sql("SELECT saved::text FROM rooms WHERE code = ?")
        .param(code)
        .query(String.class)
        .single();
  }

  private static Room roomInARunningRound(Instant savedAt) {
    Instant start = Instant.parse("2026-11-28T20:00:00Z");
    RoundStarter startsTimedRound =
        (entry, roundStart) ->
            new Round<>(TIMED_ROUND, TIMED_ROUND.start(new Settings(), roundStart));
    return Room.openedBy("ABCDE", ANNA, Team.RED)
        .joinedBy(BEN, Team.BLUE)
        .withPlaylistEntryAddedBy(ANNA, "timedRound", Map.of())
        .withMultiplierSetBy(ANNA, 0, 3)
        .startedBy(ANNA, start, 7, startsTimedRound)
        .withNextRoundStartedBy(ANNA, start, startsTimedRound)
        .withPlayerAway(BEN, savedAt);
  }

  public record Settings() {}

  record State(Map<Team, List<Nickname>> teams, TimeLimit timeLimit) {}

  static final class TimedRound implements RoundType<Settings, State> {

    @Override
    public String id() {
      return "timedRound";
    }

    @Override
    public String name() {
      return "Runde mit Zeitlimit";
    }

    @Override
    public GameLevel level() {
      return GameLevel.BEGINNER;
    }

    @Override
    public RoundTypePresentation presentation() {
      return new RoundTypePresentation(
          "Eine Runde nur für Tests, in der die Plattform ihre Regeln zeigt.",
          List.of(
              "Eine Runde nur für Tests beginnt.",
              "Jeder spielt nach ihren Regeln.",
              "Am Ende gibt es Punkte."),
          Lineup.EVERYONE,
          1);
    }

    @Override
    public Settings defaultSettings() {
      return new Settings();
    }

    @Override
    public Class<Settings> settingsType() {
      return Settings.class;
    }

    @Override
    public Class<State> stateType() {
      return State.class;
    }

    @Override
    public State start(Settings settings, RoundStart start) {
      return new State(
          start.teams(), new TimeLimit(start.at(), start.at().plus(Duration.ofSeconds(20))));
    }

    @Override
    public RoundStep<State> handle(State state, RoundEvent event) {
      return RoundStep.withoutEffects(state);
    }

    @Override
    public boolean allows(State state, Nickname player, RoundAction action) {
      return false;
    }

    @Override
    public Record viewFor(State state, Viewer viewer) {
      return state;
    }

    @Override
    public Optional<TimeLimit> timeLimit(State state) {
      return Optional.of(state.timeLimit());
    }

    @Override
    public Optional<Map<Team, Integer>> pointsOnceOver(State state) {
      return Optional.empty();
    }
  }
}
