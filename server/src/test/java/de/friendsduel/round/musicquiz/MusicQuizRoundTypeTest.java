package de.friendsduel.round.musicquiz;

import static de.friendsduel.round.musicquiz.Songs.DA_DA_DA;
import static de.friendsduel.round.musicquiz.Songs.JUMP;
import static de.friendsduel.round.musicquiz.Songs.LUFTBALLONS;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.ArtificialTime;
import de.friendsduel.music.Song;
import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotRounds;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.musicquiz.MusicQuizEffect.MusicAnswerAccepted;
import de.friendsduel.round.musicquiz.MusicQuizEffect.MusicBuzzed;
import de.friendsduel.round.musicquiz.MusicQuizEffect.MusicSnippetStarted;
import de.friendsduel.round.musicquiz.MusicQuizEffect.MusicSolved;
import de.friendsduel.round.musicquiz.MusicQuizEffect.MusicUnsolved;
import de.friendsduel.round.musicquiz.MusicQuizEffect.MusicWrongAnswer;
import de.friendsduel.round.musicquiz.deezer.DeezerClient;
import de.friendsduel.round.musicquiz.deezer.MusicMedia;
import de.friendsduel.round.musicquiz.deezer.MusicSnippets;
import de.friendsduel.round.musicquiz.deezer.MusicTokens;
import de.friendsduel.siteadmin.SiteSettings;
import de.friendsduel.siteadmin.TestSiteSettings;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class MusicQuizRoundTypeTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DIRK = new Nickname("Dirk");
  private static final Instant START = Instant.parse("2026-12-18T20:00:00Z");
  private static final RoundStart FOUR_PLAYERS =
      new RoundStart(
          Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK)), START, 42);
  private static final Viewer SPECTATOR = new Viewer.Spectator();

  private final ArtificialTime time = new ArtificialTime();
  private final MusicTokens tokens = new MusicTokens();
  private final MusicSnippets snippets =
      new MusicSnippets(new DeezerClient("http://localhost:9"), time, task -> {});

  private MusicQuizRoundType typeWith(SiteSettings settings, List<Song> songs) {
    var catalog = new InMemoryMusicCatalog(songs);
    return typeWith(
        settings,
        catalog,
        new SongPreparation(catalog, snippets) {
          @Override
          List<Song> songsFor(MusicQuizSettings entry) {
            return catalog.pick(
                java.util.Optional.ofNullable(entry.pack()),
                java.util.Optional.empty(),
                entry.songs(),
                java.util.Set.of());
          }
        });
  }

  private MusicQuizRoundType typeWith(
      SiteSettings settings, InMemoryMusicCatalog catalog, SongPreparation preparation) {
    return new MusicQuizRoundType(settings, catalog, preparation, snippets, tokens);
  }

  private MusicQuizRoundType type(Song... songs) {
    return typeWith(TestSiteSettings.withMusicQuizSwitchedOn(), List.of(songs));
  }

  private static MusicQuizSettings settings(int songs, MusicQuizAnswers answers) {
    return new MusicQuizSettings(songs, null, null, null, answers, MusicQuizSound.EVERY_DEVICE);
  }

  private static PlayerActed buzz(Nickname player, Instant at) {
    return new PlayerActed(player, RoundAction.BUZZ, RoundInput.none(), at);
  }

  private static PlayerActed answer(Nickname player, String text, Instant at) {
    return new PlayerActed(player, RoundAction.ANSWER, new RoundInput(text, null), at);
  }

  private static Instant at(int seconds) {
    return START.plusSeconds(seconds);
  }

  private MusicMedia snippetOf(MusicQuizView view) {
    String url = view.snippetUrl();
    assertThat(url).startsWith("/music-snippets/");
    return tokens.mediaOf(url.substring("/music-snippets/".length())).orElseThrow();
  }

  @Test
  void anEntryBeginsWithFiveSongsOfAllPacksMixedDifficultyOnlyTitleAndSoundEverywhere() {
    MusicQuizSettings settings = type(LUFTBALLONS).defaultSettings();

    assertThat(settings)
        .isEqualTo(
            new MusicQuizSettings(
                5, null, null, null, MusicQuizAnswers.TITLE, MusicQuizSound.EVERY_DEVICE));
  }

  @Test
  void theQuizIsOfferedOnlyWhenSwitchedOnAndTheCatalogHasSongs() {
    assertThat(type(LUFTBALLONS).offered()).isTrue();
    assertThat(type().offered()).isFalse();
    MusicQuizRoundType switchedOff =
        typeWith(TestSiteSettings.withTmdbApiKey(""), List.of(LUFTBALLONS));
    assertThat(switchedOff.offered()).isFalse();
    assertThat(switchedOff.notOfferedReason()).isEqualTo("Im Admin-Bereich ausgeschaltet.");
  }

  @Test
  void settingsRefuseZeroOrElevenSongsAndAnUnknownPack() {
    assertThatThrownBy(() -> settings(0, MusicQuizAnswers.TITLE))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Eine Runde hat 1 bis 10 Lieder.");
    assertThatThrownBy(() -> settings(11, MusicQuizAnswers.TITLE))
        .hasMessage("Eine Runde hat 1 bis 10 Lieder.");
    var unknown =
        new MusicQuizSettings(
            3, "jazz", "Jazz", null, MusicQuizAnswers.TITLE, MusicQuizSound.EVERY_DEVICE);
    assertThatThrownBy(() -> type(LUFTBALLONS).checkSettings(unknown))
        .hasMessage("Dieses Paket gibt es im Katalog nicht.");
    var known =
        new MusicQuizSettings(
            3,
            "deutsch",
            "Deutsche Hits",
            "leicht",
            MusicQuizAnswers.TITLE_OR_ARTIST,
            MusicQuizSound.MAIN_SCREEN);
    type(LUFTBALLONS).checkSettings(known);
  }

  @Test
  void switchedOffTheRoundEndsAfterANoticeWithoutPoints() {
    MusicQuizRoundType type = typeWith(TestSiteSettings.withTmdbApiKey(""), List.of(LUFTBALLONS));

    MusicQuiz round = type.start(type.defaultSettings(), FOUR_PLAYERS);

    MusicQuizView view = type.viewFor(round, SPECTATOR);
    assertThat(view.phase()).isEqualTo(MusicQuizPhase.UNAVAILABLE);
    assertThat(view.notice()).isEqualTo("Gerade können keine Hörproben geladen werden.");
    assertThat(type.timeLimit(round)).contains(new TimeLimit(START, at(5)));
    MusicQuiz over = type.handle(round, new TimeUp(at(5))).state();
    assertThat(type.pointsOnceOver(over)).contains(Map.of());
  }

  @Test
  void theFirstSongBeginsWithTenSecondsOfLeadInAndTheSnippetOfStageOne() {
    MusicQuizRoundType type = type(LUFTBALLONS, JUMP);

    MusicQuiz round = type.start(settings(2, MusicQuizAnswers.TITLE), FOUR_PLAYERS);

    MusicQuizView view = type.viewFor(round, SPECTATOR);
    assertThat(view.phase()).isEqualTo(MusicQuizPhase.LOADING);
    assertThat(view.songNumber()).isEqualTo(1);
    assertThat(view.songCount()).isEqualTo(2);
    assertThat(view.stage()).isEqualTo(1);
    assertThat(view.points()).isEqualTo(40);
    assertThat(view.firstSong()).isTrue();
    assertThat(view.snippetSeconds()).isEqualTo(2);
    assertThat(snippetOf(view).seconds()).isEqualTo(2);
    assertThat(snippetOf(view).trackId()).isEqualTo(1001L);
    assertThat(type.timeLimit(round)).contains(new TimeLimit(START, at(10)));
    assertThat(type.allows(round, ANNA, RoundAction.BUZZ)).isFalse();
  }

  @Test
  void beforeTheRevealNoViewHoldsAnythingOfTheSong() throws Exception {
    MusicQuizRoundType type = type(LUFTBALLONS);
    MusicQuiz round = type.start(settings(1, MusicQuizAnswers.TITLE), FOUR_PLAYERS);
    round = type.handle(round, new TimeUp(at(10))).state();
    round = type.handle(round, buzz(ANNA, at(11))).state();
    round = type.handle(round, answer(ANNA, "Nur geträumt", at(12))).state();

    for (Viewer viewer : List.of(SPECTATOR, new Viewer.Player(CARLA, Team.BLUE))) {
      String json = JsonMapper.builder().build().writeValueAsString(type.viewFor(round, viewer));
      assertThat(json)
          .doesNotContain("Luftballons", "Nena", "1983", "1001", "deezer", "mus-de-0001");
    }
  }

  @Test
  void whenNobodyBuzzesTheStagesRunTwoFiveTenAndTwentySecondsAndTheSongIsRevealedWithoutPoints() {
    MusicQuizRoundType type = type(LUFTBALLONS, JUMP);
    MusicQuiz round = type.start(settings(2, MusicQuizAnswers.TITLE), FOUR_PLAYERS);
    Instant now = at(10);
    int[] seconds = {2, 5, 10, 20};
    for (int stage = 1; stage <= 4; stage++) {
      RoundStep<MusicQuiz> started = type.handle(round, new TimeUp(now));
      round = started.state();
      MusicQuizView playing = type.viewFor(round, SPECTATOR);
      assertThat(playing.phase()).isEqualTo(MusicQuizPhase.PLAYING);
      assertThat(playing.stage()).isEqualTo(stage);
      assertThat(snippetOf(playing).seconds()).isEqualTo(seconds[stage - 1]);
      assertThat(started.effects())
          .containsExactly(
              new ForEveryone(new MusicSnippetStarted(1, stage, playing.snippetUrl())));
      Instant end = now.plusSeconds(seconds[stage - 1] + 5);
      assertThat(type.timeLimit(round)).contains(new TimeLimit(now, end));
      assertThat(type.allows(round, ANNA, RoundAction.BUZZ)).isTrue();
      RoundStep<MusicQuiz> after = type.handle(round, new TimeUp(end));
      round = after.state();
      if (stage < 4) {
        assertThat(type.viewFor(round, SPECTATOR).phase()).isEqualTo(MusicQuizPhase.LOADING);
        assertThat(type.timeLimit(round)).contains(new TimeLimit(end, end.plusSeconds(2)));
        now = end.plusSeconds(2);
      } else {
        assertThat(after.effects()).containsExactly(new ForEveryone(new MusicUnsolved()));
      }
    }
    MusicQuizView revealed = type.viewFor(round, SPECTATOR);
    assertThat(revealed.phase()).isEqualTo(MusicQuizPhase.REVEALING);
    assertThat(revealed.reveal().title()).isEqualTo("99 Luftballons");
    assertThat(revealed.reveal().artist()).isEqualTo("Nena");
    assertThat(revealed.reveal().year()).isEqualTo(1983);
    assertThat(revealed.reveal().winner()).isNull();
    assertThat(revealed.reveal().deezerLink()).isEqualTo("https://www.deezer.com/track/1001");
    assertThat(revealed.reveal().confusions()).containsExactly("Nur geträumt");
    String preview = revealed.reveal().previewUrl().substring("/music-snippets/".length());
    assertThat(tokens.mediaOf(preview).orElseThrow().seconds()).isEqualTo(30);
  }

  @Test
  void theFirstBuzzerAnswersAloneForTwentySecondsAndARightAnswerInStageOneBringsForty() {
    MusicQuizRoundType type = type(LUFTBALLONS, JUMP);
    MusicQuiz round = type.start(settings(2, MusicQuizAnswers.TITLE), FOUR_PLAYERS);
    round = type.handle(round, new TimeUp(at(10))).state();

    RoundStep<MusicQuiz> buzzed = type.handle(round, buzz(ANNA, at(11)));
    round = buzzed.state();

    assertThat(buzzed.effects()).containsExactly(new ForEveryone(new MusicBuzzed("Anna")));
    MusicQuizView answering = type.viewFor(round, SPECTATOR);
    assertThat(answering.phase()).isEqualTo(MusicQuizPhase.ANSWERING);
    assertThat(answering.answering()).isEqualTo("Anna");
    assertThat(answering.snippetUrl()).isNull();
    assertThat(type.timeLimit(round)).contains(new TimeLimit(at(11), at(31)));
    assertThat(type.allows(round, ANNA, RoundAction.ANSWER)).isTrue();
    assertThat(type.allows(round, CARLA, RoundAction.ANSWER)).isFalse();
    assertThat(type.allows(round, CARLA, RoundAction.BUZZ)).isFalse();

    RoundStep<MusicQuiz> solved = type.handle(round, answer(ANNA, "99 luftballons", at(13)));
    round = solved.state();

    assertThat(solved.effects())
        .containsExactly(new ForEveryone(new MusicSolved("Anna", Team.RED, 40)));
    MusicQuizView revealed = type.viewFor(round, SPECTATOR);
    assertThat(revealed.reveal().winner()).isEqualTo("Anna");
    assertThat(revealed.reveal().points()).isEqualTo(40);
    assertThat(revealed.roundPoints()).containsExactly(Map.entry(Team.RED, 40));
    assertThat(type.timeLimit(round)).contains(new TimeLimit(at(13), at(25)));
  }

  @Test
  void aWrongAnswerLocksThePlayerOutAndTheNextStageFollowsForTheOthers() {
    MusicQuizRoundType type = type(LUFTBALLONS, JUMP);
    MusicQuiz round = type.start(settings(2, MusicQuizAnswers.TITLE), FOUR_PLAYERS);
    round = type.handle(round, new TimeUp(at(10))).state();
    round = type.handle(round, new TimeUp(at(17))).state();
    round = type.handle(round, new TimeUp(at(19))).state();
    round = type.handle(round, buzz(ANNA, at(20))).state();

    RoundStep<MusicQuiz> wrong = type.handle(round, answer(ANNA, "Nur geträumt", at(22)));
    round = wrong.state();

    assertThat(wrong.effects())
        .containsExactly(new ForEveryone(new MusicWrongAnswer("Anna", Team.RED, "Nur geträumt")));
    MusicQuizView view = type.viewFor(round, SPECTATOR);
    assertThat(view.phase()).isEqualTo(MusicQuizPhase.LOADING);
    assertThat(view.stage()).isEqualTo(3);
    assertThat(view.lockedOut()).containsExactly("Anna");
    assertThat(view.wrongAnswers())
        .containsExactly(
            new MusicQuizView.MusicQuizWrongAnswer("Anna", Team.RED, "Nur geträumt", 2, 30));
    round = type.handle(round, new TimeUp(at(24))).state();
    assertThat(type.allows(round, ANNA, RoundAction.BUZZ)).isFalse();
    assertThat(type.allows(round, CARLA, RoundAction.BUZZ)).isTrue();

    round = type.handle(round, buzz(CARLA, at(25))).state();
    round = type.handle(round, answer(CARLA, "99 Luftballons", at(26))).state();

    assertThat(type.viewFor(round, SPECTATOR).roundPoints())
        .containsExactly(Map.entry(Team.BLUE, 20));
  }

  @Test
  void aTimeToAnswerThatRunsOutLocksThePlayerOutLikeAWrongAnswer() {
    MusicQuizRoundType type = type(LUFTBALLONS);
    MusicQuiz round = type.start(settings(1, MusicQuizAnswers.TITLE), FOUR_PLAYERS);
    round = type.handle(round, new TimeUp(at(10))).state();
    round = type.handle(round, buzz(ANNA, at(11))).state();

    RoundStep<MusicQuiz> late = type.handle(round, new TimeUp(at(31)));

    assertThat(late.effects())
        .containsExactly(new ForEveryone(new MusicWrongAnswer("Anna", Team.RED, null)));
    MusicQuizView view = type.viewFor(late.state(), SPECTATOR);
    assertThat(view.stage()).isEqualTo(2);
    assertThat(view.lockedOut()).containsExactly("Anna");
  }

  @Test
  void aWrongAnswerInStageFourPlaysStageFourAgainUnderANewAddress() {
    MusicQuizRoundType type = type(LUFTBALLONS);
    MusicQuiz round = type.start(settings(1, MusicQuizAnswers.TITLE), FOUR_PLAYERS);
    Instant now = at(10);
    for (int stage = 1; stage < 4; stage++) {
      round = type.handle(round, new TimeUp(now)).state();
      now = now.plusSeconds(Stage.seconds(stage) + 5);
      round = type.handle(round, new TimeUp(now)).state();
      now = now.plusSeconds(2);
    }
    round = type.handle(round, new TimeUp(now)).state();
    String first = type.viewFor(round, SPECTATOR).snippetUrl();
    round = type.handle(round, buzz(BEN, now.plusSeconds(1))).state();

    round = type.handle(round, answer(BEN, "Jump", now.plusSeconds(2))).state();

    MusicQuizView again = type.viewFor(round, SPECTATOR);
    assertThat(again.stage()).isEqualTo(4);
    assertThat(again.points()).isEqualTo(10);
    assertThat(again.snippetUrl()).isNotEqualTo(first);
    assertThat(snippetOf(again).seconds()).isEqualTo(20);
  }

  @Test
  void whenEverybodyIsLockedOutTheSongIsRevealedWithoutPoints() {
    MusicQuizRoundType type = type(LUFTBALLONS);
    MusicQuiz round = type.start(settings(1, MusicQuizAnswers.TITLE), FOUR_PLAYERS);
    Instant now = at(10);
    RoundStep<MusicQuiz> last = null;
    for (Nickname player : List.of(ANNA, BEN, CARLA, DIRK)) {
      round = type.handle(round, new TimeUp(now)).state();
      round = type.handle(round, buzz(player, now.plusSeconds(1))).state();
      last = type.handle(round, answer(player, "falsch", now.plusSeconds(2)));
      round = last.state();
      now = now.plusSeconds(4);
    }

    assertThat(last.effects())
        .containsExactly(
            new ForEveryone(new MusicWrongAnswer("Dirk", Team.BLUE, "falsch")),
            new ForEveryone(new MusicUnsolved()));
    assertThat(type.viewFor(round, SPECTATOR).phase()).isEqualTo(MusicQuizPhase.REVEALING);
  }

  @Test
  void theRoomAdminMayAcceptOneWrongAnswerOfAnUnsolvedSongForThePointsOfItsStage() {
    MusicQuizRoundType type = type(DA_DA_DA);
    MusicQuiz round = type.start(settings(1, MusicQuizAnswers.TITLE), FOUR_PLAYERS);
    round = type.handle(round, new TimeUp(at(10))).state();
    round = type.handle(round, new TimeUp(at(17))).state();
    round = type.handle(round, new TimeUp(at(19))).state();
    round = type.handle(round, buzz(ANNA, at(20))).state();
    round = type.handle(round, answer(ANNA, "Aha aha aha", at(21))).state();
    for (Nickname player : List.of(BEN, CARLA, DIRK)) {
      round = type.handle(round, new TimeUp(at(23))).state();
      round = type.handle(round, buzz(player, at(24))).state();
      round = type.handle(round, new TimeUp(at(44))).state();
    }
    MusicQuiz revealing = round;
    assertThat(type.viewFor(round, SPECTATOR).phase()).isEqualTo(MusicQuizPhase.REVEALING);
    assertThat(type.allows(round, ANNA, RoundAction.ACCEPT_ANSWER)).isTrue();
    assertThatThrownBy(() ->
            type.checkInput(revealing, ANNA, RoundAction.ACCEPT_ANSWER, new RoundInput(null, 1)))
        .hasMessage("Diese Antwort gibt es nicht.");

    RoundStep<MusicQuiz> accepted =
        type.handle(
            round,
            new PlayerActed(ANNA, RoundAction.ACCEPT_ANSWER, new RoundInput(null, 0), at(50)));

    assertThat(accepted.effects())
        .containsExactly(new ForEveryone(new MusicAnswerAccepted("Anna", Team.RED, 30)));
    MusicQuizView view = type.viewFor(accepted.state(), SPECTATOR);
    assertThat(view.reveal().accepted()).isZero();
    assertThat(view.reveal().winner()).isEqualTo("Anna");
    assertThat(view.roundPoints()).containsExactly(Map.entry(Team.RED, 30));
    assertThat(type.allows(accepted.state(), ANNA, RoundAction.ACCEPT_ANSWER)).isFalse();
  }

  @Test
  void aSolvedSongOffersNoAcceptance() {
    MusicQuizRoundType type = type(LUFTBALLONS);
    MusicQuiz round = type.start(settings(1, MusicQuizAnswers.TITLE), FOUR_PLAYERS);
    round = type.handle(round, new TimeUp(at(10))).state();
    round = type.handle(round, buzz(ANNA, at(11))).state();
    round = type.handle(round, answer(ANNA, "Nur geträumt", at(12))).state();
    round = type.handle(round, new TimeUp(at(14))).state();
    round = type.handle(round, buzz(CARLA, at(15))).state();
    round = type.handle(round, answer(CARLA, "99 Luftballons", at(16))).state();

    assertThat(type.allows(round, ANNA, RoundAction.ACCEPT_ANSWER)).isFalse();
  }

  @Test
  void theRoundSumsThePointsOfAllSongsAndEndsAfterTheLastReveal() {
    MusicQuizRoundType type = type(LUFTBALLONS, JUMP, DA_DA_DA);
    MusicQuiz round = type.start(settings(3, MusicQuizAnswers.TITLE), FOUR_PLAYERS);
    round = type.handle(round, new TimeUp(at(10))).state();
    round = type.handle(round, buzz(ANNA, at(11))).state();
    round = type.handle(round, answer(ANNA, "99 Luftballons", at(12))).state();
    round = type.handle(round, new TimeUp(at(24))).state();
    assertThat(type.timeLimit(round)).contains(new TimeLimit(at(24), at(29)));
    assertThat(type.viewFor(round, SPECTATOR).firstSong()).isFalse();
    round = type.handle(round, new TimeUp(at(29))).state();
    round = type.handle(round, new TimeUp(at(36))).state();
    round = type.handle(round, new TimeUp(at(38))).state();
    round = type.handle(round, new TimeUp(at(48))).state();
    round = type.handle(round, new TimeUp(at(50))).state();
    round = type.handle(round, buzz(CARLA, at(51))).state();
    round = type.handle(round, answer(CARLA, "Jump", at(52))).state();
    round = type.handle(round, new TimeUp(at(64))).state();
    Instant now = at(69);
    for (int stage = 1; stage <= 4; stage++) {
      round = type.handle(round, new TimeUp(now)).state();
      now = now.plusSeconds(Stage.seconds(stage) + 5);
      round = type.handle(round, new TimeUp(now)).state();
      now = now.plusSeconds(2);
    }
    assertThat(type.pointsOnceOver(round)).isEmpty();

    round = type.handle(round, new TimeUp(now.plusSeconds(10))).state();

    assertThat(type.pointsOnceOver(round)).contains(Map.of(Team.RED, 40, Team.BLUE, 20));
  }

  @Test
  void theAnswererRemovedCountsAsTimeRunOut() {
    MusicQuizRoundType type = type(LUFTBALLONS);
    MusicQuiz round = type.start(settings(1, MusicQuizAnswers.TITLE), FOUR_PLAYERS);
    round = type.handle(round, new TimeUp(at(10))).state();
    round = type.handle(round, buzz(ANNA, at(11))).state();

    round = type.handle(round, new PlayerLeft(ANNA, at(12))).state();

    MusicQuizView view = type.viewFor(round, SPECTATOR);
    assertThat(view.phase()).isEqualTo(MusicQuizPhase.LOADING);
    assertThat(view.stage()).isEqualTo(2);
    assertThat(type.allows(round, ANNA, RoundAction.BUZZ)).isFalse();
    assertThat(type.allows(round, ANNA, RoundAction.ANSWER)).isFalse();
  }

  @Test
  void removingTheLastFreePlayerRevealsTheSongAtOnce() {
    MusicQuizRoundType type = type(LUFTBALLONS);
    MusicQuiz round = type.start(settings(1, MusicQuizAnswers.TITLE), FOUR_PLAYERS);
    Instant now = at(10);
    for (Nickname player : List.of(ANNA, BEN, CARLA)) {
      round = type.handle(round, new TimeUp(now)).state();
      round = type.handle(round, buzz(player, now.plusSeconds(1))).state();
      round = type.handle(round, answer(player, "falsch", now.plusSeconds(2))).state();
      now = now.plusSeconds(4);
    }
    round = type.handle(round, new TimeUp(now)).state();

    RoundStep<MusicQuiz> left = type.handle(round, new PlayerLeft(DIRK, now.plusSeconds(1)));

    assertThat(left.effects()).containsExactly(new ForEveryone(new MusicUnsolved()));
    assertThat(type.viewFor(left.state(), SPECTATOR).phase()).isEqualTo(MusicQuizPhase.REVEALING);
  }

  @Test
  void theRoundReadsBackFromJsonAndPlaysOn() throws Exception {
    MusicQuizRoundType type = type(LUFTBALLONS, JUMP);
    MusicQuiz round = type.start(settings(2, MusicQuizAnswers.TITLE), FOUR_PLAYERS);
    round = type.handle(round, new TimeUp(at(10))).state();
    round = type.handle(round, buzz(BEN, at(11))).state();
    round = type.handle(round, answer(BEN, "Nur geträumt", at(12))).state();
    JsonMapper json = JsonMapper.builder().build();

    MusicQuiz read = json.readValue(json.writeValueAsString(round), MusicQuiz.class);

    assertThat(read).isEqualTo(round);
    MusicQuiz on = type.handle(read, new TimeUp(at(14))).state();
    assertThat(type.allows(on, BEN, RoundAction.BUZZ)).isFalse();
    assertThat(type.allows(on, ANNA, RoundAction.BUZZ)).isTrue();
  }

  @Test
  void aLongAnswerIsRefused() {
    MusicQuizRoundType type = type(LUFTBALLONS);
    MusicQuiz round = type.start(settings(1, MusicQuizAnswers.TITLE), FOUR_PLAYERS);

    assertThatThrownBy(() ->
            type.checkInput(round, ANNA, RoundAction.ANSWER, new RoundInput("x".repeat(101), null)))
        .hasMessage("Die Antwort ist zu lang.");
  }

  @Test
  void aStrongerBotRecognisesMoreSongs() {
    var quiz = type(LUFTBALLONS, DA_DA_DA, JUMP);
    var settings = settings(3, MusicQuizAnswers.TITLE);

    assertThat(BotRounds.wonByRed(quiz, settings, BotLevel.HARD, BotLevel.EASY, 40))
        .isGreaterThan(28);
    assertThat(BotRounds.wonByRed(quiz, settings, BotLevel.EASY, BotLevel.HARD, 40)).isLessThan(12);
  }
}
