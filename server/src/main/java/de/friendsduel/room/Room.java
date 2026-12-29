package de.friendsduel.room;

import de.friendsduel.round.BotMind;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStarter;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.SettingsValidator;
import de.friendsduel.round.TimeLimit;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Consumer;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.function.UnaryOperator;
import java.util.stream.IntStream;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

public record Room(
    String code,
    List<Player> players,
    Instant adminHandoverAt,
    Instant nobodyConnectedSince,
    List<PlaylistEntry> playlist,
    Match match,
    Instant openedAt,
    Instant lastActivityAt,
    Integer maxPlayers,
    RoomLook look,
    EveningOrder order,
    EveningPreview preview,
    ShowAdvance advance,
    GameChoice choice,
    @Nullable GameVote vote,
    RatingSettings ratings,
    @Nullable GameRating rating,
    List<Director> directors) {

  private static final int MIN_PLAYERS = 2;
  public static final int MAX_PLAYERS = 12;
  private static final int MAX_SCORE = 99_999;
  private static final int MAX_PLAYLIST_ENTRIES = 50;
  private static final Duration ADMIN_ABSENCE_LIMIT = Duration.ofMinutes(2);
  private static final Duration ABANDONMENT_LIMIT = Duration.ofHours(24);
  private static final List<String> BOT_NAMES =
      List.of(
          "Byte",
          "Pixel",
          "Chip",
          "Turbo",
          "Bit",
          "Robo",
          "Gizmo",
          "Bolt",
          "Nano",
          "Volt",
          "Sprocket",
          "Widget");
  // The red carpet intro: an opening, one arrival per player, and a closing.
  public static final Duration INTRO_OPENING = Duration.ofMillis(3_000);
  public static final Duration INTRO_ARRIVAL = Duration.ofMillis(4_000);
  public static final Duration INTRO_CLOSING = Duration.ofMillis(2_500);
  // After the red carpet, the host greets every player in turn.
  public static final Duration GREETING = Duration.ofMillis(4_000);
  // The sentences themselves are in the web app, which has exactly this many.
  public static final int GREETING_SENTENCES = 12;
  // Before a round of an evening with the wheel or with surprises: the wheel spins, then the next
  // game is revealed.
  public static final Duration WHEEL_SPIN = Duration.ofMillis(5_000);
  public static final Duration REVEAL = Duration.ofMillis(3_000);
  // How long the games that won the vote are shown before the evening starts by itself.
  public static final Duration VOTE_RESULT = Duration.ofMillis(7_000);

  // Rooms saved before they kept their number of places have twelve, and those saved before they
  // had a look, or with a look no longer offered, have the default look Pixel.
  public Room {
    if (maxPlayers == null) {
      maxPlayers = MAX_PLAYERS;
    }
    if (look == null) {
      look = RoomLook.PIXEL;
    }
    // Rooms saved before an evening had an order and a preview play as arranged and show it.
    if (order == null) {
      order = EveningOrder.FIXED;
    }
    if (preview == null) {
      preview = EveningPreview.SHOWN;
    }
    // Rooms saved before the show could wait for the room admin go on by themselves, as they did.
    if (advance == null) {
      advance = ShowAdvance.AUTOMATIC;
    }
    // Rooms saved before the players could vote for the games leave the choice to the room admin.
    if (choice == null) {
      choice = GameChoice.DEFAULT;
    }
    // Rooms saved before the players could rate the games do not ask them to.
    if (ratings == null) {
      ratings = RatingSettings.DEFAULT;
    }
    // Rooms saved before the room admin could leave the playing to others have only players.
    if (directors == null) {
      directors = List.of();
    }
    if (match != null) {
      match = match.withOrderIfMissing(playlist.size());
    }
  }

  public static Room openedBy(String code, Nickname nickname, Team team) {
    return openedBy(code, nickname, team, null);
  }

  public static Room openedBy(String code, Nickname nickname, Team team, Avatar avatar) {
    return openedBy(code, nickname, team, avatar, null);
  }

  public static Room openedBy(
      String code, Nickname nickname, Team team, Avatar avatar, @Nullable UUID account) {
    return opened(
        code, List.of(new Player(nickname, team, true, true, avatar, account)), List.of());
  }

  /** A room whose room admin does not play: the players are all still to come. */
  public static Room openedByDirector(String code) {
    return openedByDirector(code, null);
  }

  public static Room openedByDirector(String code, @Nullable UUID account) {
    return opened(
        code, List.of(), List.of(new Director(new Nickname(Director.NAME), true, true, account)));
  }

  private static Room opened(String code, List<Player> players, List<Director> directors) {
    return new Room(
        code,
        players,
        null,
        null,
        List.of(),
        null,
        null,
        null,
        MAX_PLAYERS,
        RoomLook.PIXEL,
        EveningOrder.FIXED,
        EveningPreview.SHOWN,
        ShowAdvance.AUTOMATIC,
        GameChoice.DEFAULT,
        null,
        RatingSettings.DEFAULT,
        null,
        directors);
  }

  Room withOpenedAndLastActiveAt(Instant moment) {
    return new Room(
        code,
        players,
        adminHandoverAt,
        nobodyConnectedSince,
        playlist,
        match,
        moment,
        moment,
        maxPlayers,
        look,
        order,
        preview,
        advance,
        choice,
        vote,
        ratings,
        rating,
        directors);
  }

  Room withLastActivityAt(Instant moment) {
    return new Room(
        code,
        players,
        adminHandoverAt,
        nobodyConnectedSince,
        playlist,
        match,
        openedAt,
        moment,
        maxPlayers,
        look,
        order,
        preview,
        advance,
        choice,
        vote,
        ratings,
        rating,
        directors);
  }

  public Room joinedBy(Nickname nickname, Team team) {
    return joinedBy(nickname, team, null);
  }

  public Room joinedBy(Nickname nickname, Team team, Avatar avatar) {
    return joinedBy(nickname, team, avatar, null);
  }

  public Room joinedBy(Nickname nickname, Team team, Avatar avatar, @Nullable UUID account) {
    if (players.size() >= maxPlayers) {
      throw new RejectionException("Der Raum ist voll.");
    }
    if (isTaken(nickname)) {
      throw new RejectionException("Dieser Name ist schon vergeben.");
    }
    Room joined =
        withPlayers(
            Stream.concat(
                    players.stream(),
                    Stream.of(new Player(nickname, team, !hasAdmin(), true, avatar, account)))
                .toList());
    return joined
        .withRunningEveningChanged(evening -> evening.withLateJoiner(nickname, team))
        .withLatePlayerInTheRound(nickname)
        .withTeamsBackNoted();
  }

  /**
   * The room admin brings in a bot in the lobby. Without a team it joins the team with fewer
   * players, red on a tie. A bot takes a place like every player; beyond that there is no limit.
   */
  public Room withBotAddedBy(Nickname requester, @Nullable Team team, BotLevel level) {
    requireAdmin(requester);
    if (phase() != RoomPhase.LOBBY) {
      throw new RejectionException("Bots lassen sich nur in der Lobby dazuholen.");
    }
    if (level == null) {
      throw new RejectionException("Bitte wähle eine Stärke.");
    }
    if (players.size() >= maxPlayers) {
      throw new RejectionException("Der Raum ist voll.");
    }
    Team chosen = team == null ? smallerTeam() : team;
    return withPlayers(
        Stream.concat(players.stream(), Stream.of(Player.bot(freeBotName(), chosen, level)))
            .toList());
  }

  private Team smallerTeam() {
    long red = players.stream().filter(player -> player.team() == Team.RED).count();
    long blue = players.size() - red;
    return blue < red ? Team.BLUE : Team.RED;
  }

  private Nickname freeBotName() {
    for (int round = 1; ; round++) {
      for (String name : BOT_NAMES) {
        var candidate = new Nickname(round == 1 ? name : name + " " + round);
        if (!isTaken(candidate)) {
          return candidate;
        }
      }
    }
  }

  private boolean isTaken(Nickname nickname) {
    return Stream.concat(
            players.stream().map(Player::nickname), directors.stream().map(Director::nickname))
        .anyMatch(taken -> taken.isSameAs(nickname));
  }

  // ---- The room admin who runs the evening without playing.

  /** What the next one who stops playing is called. */
  public Nickname freeDirectorName() {
    return IntStream.iterate(1, number -> number + 1)
        .mapToObj(
            number -> new Nickname(number == 1 ? Director.NAME : Director.NAME + " " + number))
        .filter(name -> !isTaken(name))
        .findFirst()
        .orElseThrow();
  }

  /**
   * The room admin gives up place and team and only runs the evening from now on. The own nickname
   * is free again, for joining with the phone.
   */
  public Room withPlayingStoppedBy(Nickname requester, Nickname directorName) {
    requireAdmin(requester);
    requireLobbyToChangeWhoPlays();
    if (!isPlaying(requester)) {
      throw new RejectionException("Du spielst schon nicht mit.");
    }
    UUID account =
        players.stream()
            .filter(player -> player.nickname().equals(requester))
            .findFirst()
            .orElseThrow()
            .account();
    return withPeople(
        players.stream().filter(player -> !player.nickname().equals(requester)).toList(),
        Stream.concat(
                directors.stream(), Stream.of(new Director(directorName, true, true, account)))
            .toList());
  }

  /** A director takes a place as a player and stays room admin, if they are. */
  public Room withPlayingStartedBy(
      Nickname requester,
      Nickname nickname,
      Team team,
      @Nullable Avatar avatar,
      @Nullable UUID account) {
    requireLobbyToChangeWhoPlays();
    Director director =
        directors.stream()
            .filter(each -> each.nickname().equals(requester))
            .findFirst()
            .orElseThrow(() -> new RejectionException("Du spielst schon mit."));
    if (account != null && seatOf(account).isPresent()) {
      throw new RejectionException("Du spielst schon auf einem anderen Gerät mit.");
    }
    // Joining takes over the role of a room admin who is gone.
    return withPeople(players, directors.stream().filter(each -> !each.equals(director)).toList())
        .joinedBy(nickname, team, avatar, account);
  }

  private void requireLobbyToChangeWhoPlays() {
    if (phase() != RoomPhase.LOBBY) {
      throw new RejectionException("Ob du mitspielst, lässt sich nur in der Lobby ändern.");
    }
  }

  private boolean isPlaying(Nickname nickname) {
    return players.stream().anyMatch(player -> player.nickname().equals(nickname));
  }

  private void requirePlaying(Nickname nickname) {
    if (!isPlaying(nickname)) {
      throw new RejectionException("Du spielst nicht mit.");
    }
  }

  /** Where the account is in the room: the seat it plays on first, then as a director. */
  public List<Nickname> placesOf(UUID account) {
    return Stream.concat(
            seatOf(account).stream(),
            directors.stream()
                .filter(director -> account.equals(director.account()))
                .map(Director::nickname))
        .toList();
  }

  /** The seat on which the account plays. */
  public Optional<Nickname> seatOf(UUID account) {
    return players.stream()
        .filter(player -> account.equals(player.account()))
        .map(Player::nickname)
        .findFirst();
  }

  public Room withMaxPlayersSetBy(Nickname requester, int changedMaxPlayers) {
    requireAdmin(requester);
    if (phase() != RoomPhase.LOBBY) {
      throw new RejectionException(
          "Die Zahl der Spielerplätze lässt sich nur in der Lobby ändern.");
    }
    if (changedMaxPlayers < MIN_PLAYERS || changedMaxPlayers > MAX_PLAYERS) {
      throw new RejectionException("Die Zahl der Spielerplätze muss zwischen 2 und 12 liegen.");
    }
    if (changedMaxPlayers < players.size()) {
      throw new RejectionException("Im Raum sind schon %d Spieler.".formatted(players.size()));
    }
    return new Room(
        code,
        players,
        adminHandoverAt,
        nobodyConnectedSince,
        playlist,
        match,
        openedAt,
        lastActivityAt,
        changedMaxPlayers,
        look,
        order,
        preview,
        advance,
        choice,
        vote,
        ratings,
        rating,
        directors);
  }

  public Room withLookSetBy(Nickname requester, RoomLook changedLook) {
    requireAdmin(requester);
    return new Room(
        code,
        players,
        adminHandoverAt,
        nobodyConnectedSince,
        playlist,
        match,
        openedAt,
        lastActivityAt,
        maxPlayers,
        changedLook,
        order,
        preview,
        advance,
        choice,
        vote,
        ratings,
        rating,
        directors);
  }

  public Room withOwnTeamChangedBy(Nickname nickname, Team team) {
    if (match != null) {
      throw new RejectionException("Während des Abends kannst du das Team nicht selbst wechseln.");
    }
    return withPlayerInTeam(nickname, team);
  }

  public Room withPlayerInTeam(Nickname nickname, Team team) {
    return withPlayerChanged(nickname, player -> player.withTeam(team));
  }

  public Room withPlayerMovedBy(Nickname requester, Nickname moved, Team team, Instant now) {
    requireAdmin(requester);
    if (phase() == RoomPhase.ROUND) {
      throw new RejectionException("Spieler lassen sich erst nach der Runde verschieben.");
    }
    return withPlayerInTeam(moved, team)
        .withRunningEveningChanged(evening -> evening.withPlayerMovedTo(moved, team))
        .withTeamsBackNoted()
        .withPauseIfATeamIsMissing(now);
  }

  public Room withPlayerAway(Nickname nickname, Instant now) {
    Room withPlayerAway =
        withConnected(nickname, false)
            .withPauseIfATeamIsMissing(now)
            .withAbandonmentNoted(now)
            .withVoteClosedIfEveryoneIsDone(now)
            .withRatingClosedIfEveryoneIsDone(now);
    return isAdmin(nickname)
        ? withPlayerAway.withAdminHandoverAt(now.plus(ADMIN_ABSENCE_LIMIT))
        : withPlayerAway;
  }

  public Room withPlayerBack(Nickname nickname) {
    Room withPlayerBack =
        withConnected(nickname, true).withLatePlayerInTheRound(nickname).withTeamsBackNoted();
    if (!hasAdmin()) {
      return withPlayerBack.withAdminRoleFor(nickname);
    }
    return isAdmin(nickname) ? withPlayerBack.withAdminHandoverAt(null) : withPlayerBack;
  }

  // A director who comes back has no team and stays out of the round.
  private Room withLatePlayerInTheRound(Nickname nickname) {
    if (phase() != RoomPhase.ROUND) {
      return this;
    }
    return teamOf(nickname)
        .map(team -> withMatch(match.withLatePlayerInTheRound(nickname, team)))
        .orElse(this);
  }

  public Room withSeatTakenOverBy(Nickname nickname, Avatar avatar) {
    return withPlayerBack(nickname)
        .withPlayerChanged(nickname, player -> player.withAvatar(avatar));
  }

  public Room withAccountEndedAt(Nickname nickname, UUID account) {
    return withPersonChanged(
        nickname,
        player -> account.equals(player.account()) ? player.withoutAccount() : player,
        director -> account.equals(director.account()) ? director.withoutAccount() : director);
  }

  public Room withAdminHandedOverIfDue(Instant now) {
    if (adminHandoverAt == null || now.isBefore(adminHandoverAt)) {
      return this;
    }
    return withoutAdmin()
        .withAdminHandoverAt(null)
        .withAdminRoleForTheConnectedPlayerLongestInTheRoom();
  }

  public Room withAdminHandedOverBy(Nickname requester, Nickname successor) {
    requireAdmin(requester);
    if (successor.equals(requester)) {
      throw new RejectionException("Du hast die Rolle Raum-Admin schon.");
    }
    return withAdminAppointed(successor);
  }

  public Room withAdminAppointed(Nickname successor) {
    if (isAdmin(successor)) {
      throw new RejectionException(successor.value() + " ist schon Raum-Admin.");
    }
    if (!isConnected(successor)) {
      throw new RejectionException("Die Rolle Raum-Admin kann nur an verbundene Spieler gehen.");
    }
    if (isBot(successor)) {
      throw new RejectionException("Ein Bot kann nicht Raum-Admin werden.");
    }
    return withoutAdmin().withAdminHandoverAt(null).withAdminRoleFor(successor);
  }

  public RoomChange withPlayerRemovedBy(
      Nickname requester, Nickname removed, Instant now, RoundStarter roundStarter) {
    requireAdmin(requester);
    if (removed.equals(requester)) {
      throw new RejectionException("Du kannst dich nicht selbst entfernen.");
    }
    return withPlayerTakenOut(removed, now, roundStarter);
  }

  /** Removes any player, also the room admin or the last one connected, for the site admin. */
  public RoomChange withPlayerRemovedBySiteAdmin(
      Nickname removed, Instant now, RoundStarter roundStarter) {
    if (!isInTheRoom(removed) && !isDirector(removed)) {
      throw new RejectionException("Diesen Spieler gibt es in diesem Raum nicht.");
    }
    return withPlayerGone(removed, now, roundStarter);
  }

  /** Whoever leaves gives up the seat, in every phase; the evening goes on without them. */
  public RoomChange leftBy(Nickname nickname, Instant now, RoundStarter roundStarter) {
    return withPlayerGone(nickname, now, roundStarter);
  }

  // Unlike a player removed by the room admin, this one may be the last one connected.
  private RoomChange withPlayerGone(Nickname gone, Instant now, RoundStarter roundStarter) {
    RoomChange change = withPlayerTakenOut(gone, now, roundStarter);
    return new RoomChange(
        change.room().withAbandonmentNoted(now), change.effects(), change.light());
  }

  private RoomChange withPlayerTakenOut(Nickname removed, Instant now, RoundStarter roundStarter) {
    RoomChange told = withRoundToldThatPlayerLeft(removed, now);
    Room withoutRemoved =
        told.room()
            .without(removed)
            .withRunningEveningChanged(evening -> evening.withoutPlayer(removed))
            .withPauseIfATeamIsMissing(now)
            .withVoteClosedIfEveryoneIsDone(now)
            .withRatingClosedIfEveryoneIsDone(now)
            .withNextRoundIfEveryConnectedPlayerIsReady(now, roundStarter);
    RoomChange afterwards =
        isAtTurn(removed) && told.room().mayActInTheRound(removed)
            ? withoutRemoved.withTurnOfRemovedPlayerEnded(now)
            : RoomChange.withoutEffects(withoutRemoved);
    return inSequence(told, afterwards);
  }

  private RoomChange withTurnOfRemovedPlayerEnded(Instant now) {
    return isPaused()
        ? RoomChange.withoutEffects(withRunningEveningChanged(Match::withTurnEndingOnResume))
        : withRoundEvent(new TimeUp(roundTimeAt(now)), now);
  }

  private RoomChange withRoundToldThatPlayerLeft(Nickname player, Instant now) {
    return phase() == RoomPhase.ROUND && match.takesPartInTheRound(player)
        ? withRoundEvent(new PlayerLeft(player, roundTimeAt(now)), now)
        : RoomChange.withoutEffects(this);
  }

  public void requireClosableBy(Nickname requester) {
    requireAdmin(requester);
  }

  // Time limits and the absence of an admin who was away already keep the time left at the stop.
  // Whoever was connected until the stop counts as away from the restart on, so that the role
  // room admin does not pass on merely because the server was down; nobody is connected since
  // the stop, though, which is what makes the room abandoned.
  Room restartedAt(Instant stopped, Instant now) {
    Room restarted =
        withoutRunningVote()
            .withoutRatingOfTheLastGame()
            .withPauseOfARunningEveningAt(stopped)
            .withAdminHandoverPostponedBy(Duration.between(stopped, now));
    for (Player player : players) {
      if (player.connected() && player.isHuman()) {
        restarted = restarted.withPlayerAway(player.nickname(), now);
      }
    }
    for (Director director : directors) {
      if (director.connected()) {
        restarted = restarted.withPlayerAway(director.nickname(), now);
      }
    }
    return restarted.withNobodyConnectedSince(
        nobodyConnectedSince == null ? stopped : nobodyConnectedSince);
  }

  public Room withPlaylistEntryAddedBy(
      Nickname requester, String roundType, Map<String, Object> settings) {
    return withPlaylistEntryAddedBy(requester, roundType, settings, null);
  }

  /** Inserts a new entry at the position, or appends it without one. */
  public Room withPlaylistEntryAddedBy(
      Nickname requester,
      String roundType,
      Map<String, Object> settings,
      @Nullable Integer position) {
    requireAdmin(requester);
    if (position != null && (position < 0 || position > playlist.size())) {
      throw new RejectionException("Diese Stelle gibt es in der Playlist nicht.");
    }
    if (playlist.size() >= MAX_PLAYLIST_ENTRIES) {
      throw new RejectionException(
          "Mehr als %d Spiele passen nicht in die Playlist.".formatted(MAX_PLAYLIST_ENTRIES));
    }
    return withPlaylistEdited(entries ->
        entries.add(
            position == null ? entries.size() : position,
            new PlaylistEntry(roundType, settings, 1)));
  }

  public Room withEveningOrderSetBy(Nickname requester, EveningOrder changed) {
    requireAdmin(requester);
    requireLobbyForTheEveningSettings();
    return new Room(
        code,
        players,
        adminHandoverAt,
        nobodyConnectedSince,
        playlist,
        match,
        openedAt,
        lastActivityAt,
        maxPlayers,
        look,
        changed,
        preview,
        advance,
        choice,
        vote,
        ratings,
        rating,
        directors);
  }

  public Room withEveningPreviewSetBy(Nickname requester, EveningPreview changed) {
    requireAdmin(requester);
    requireLobbyForTheEveningSettings();
    return new Room(
        code,
        players,
        adminHandoverAt,
        nobodyConnectedSince,
        playlist,
        match,
        openedAt,
        lastActivityAt,
        maxPlayers,
        look,
        order,
        changed,
        advance,
        choice,
        vote,
        ratings,
        rating,
        directors);
  }

  /** The room as opened, with how the show goes on as the server sets it for new rooms. */
  public Room withShowAdvance(ShowAdvance changed) {
    return new Room(
        code,
        players,
        adminHandoverAt,
        nobodyConnectedSince,
        playlist,
        match,
        openedAt,
        lastActivityAt,
        maxPlayers,
        look,
        order,
        preview,
        changed,
        choice,
        vote,
        ratings,
        rating,
        directors);
  }

  /**
   * The room admin may change it at any time; switched to go on by itself, a show waiting for the
   * room admin goes on at once.
   */
  public RoomChange withShowAdvanceSetBy(
      Nickname requester, ShowAdvance changed, Instant now, RoundStarter roundStarter) {
    requireAdmin(requester);
    Room set = withShowAdvance(changed);
    return changed == ShowAdvance.AUTOMATIC && waitsForTheRoomAdmin(now)
        ? set.movedOnAt(now, roundStarter)
        : RoomChange.withoutEffects(set);
  }

  private void requireLobbyForTheEveningSettings() {
    requireNoVote();
    if (match != null) {
      throw new RejectionException("Während des Abends lässt sich der Ablauf nicht ändern.");
    }
  }

  public Room withPlaylistEntryRemovedBy(Nickname requester, int position) {
    requireAdmin(requester);
    requireEntryAt(position);
    return withPlaylistEdited(entries -> entries.remove(position));
  }

  public Room withPlaylistEntryMovedBy(Nickname requester, int from, int to) {
    requireAdmin(requester);
    requireEntryAt(from);
    requireEntryAt(to);
    return withPlaylistEdited(entries -> entries.add(to, entries.remove(from)));
  }

  public Room withMultiplierSetBy(Nickname requester, int position, int multiplier) {
    requireAdmin(requester);
    requireEntryAt(position);
    return withPlaylistEdited(
        entries -> entries.set(position, entries.get(position).withMultiplier(multiplier)));
  }

  public Room withPlaylistEntrySettingsSetBy(
      Nickname requester,
      int position,
      Map<String, Object> settings,
      SettingsValidator settingsValidator) {
    requireAdmin(requester);
    requireEntryAt(position);
    return withPlaylistEdited(entries -> {
      PlaylistEntry entry = entries.get(position);
      entries.set(
          position,
          entry.withSettings(settingsValidator.validSettings(entry.roundType(), settings)));
    });
  }

  public Room startedBy(Nickname requester, Instant now, long seed, RoundStarter roundStarter) {
    return startedBy(requester, now, seed, roundStarter, false);
  }

  // The evening starts in the round break before its first round, with the intro paused until every
  // player has arrived over the red carpet and was greeted; lead and card of the first round
  // follow.
  public Room startedBy(
      Nickname requester, Instant now, long seed, RoundStarter roundStarter, boolean withIntro) {
    requireAdmin(requester);
    if (match != null) {
      throw new RejectionException("Der Abend läuft schon.");
    }
    if (vote != null && !vote.isClosed()) {
      throw new RejectionException("Die Abstimmung läuft noch.");
    }
    if (vote == null && playlist.isEmpty()) {
      throw new RejectionException("Für den Abend ist mindestens eine Runde nötig.");
    }
    requireConnectedPlayerInEveryTeam();
    return vote == null
        ? withEveningStarted(now, seed, withIntro)
        : withPlaylist(
                Stream.concat(playlist.stream(), vote.entriesOfTheWinners().stream()).toList())
            .withEveningStarted(now, seed, withIntro);
  }

  private Room withEveningStarted(Instant now, long seed, boolean withIntro) {
    Match started = Match.start(teams(), now, seed, Match.orderOf(playlist.size(), order, seed));
    return withMatch(
        withIntro
            ? started.inIntroAt(now, greetingsOfTheConnectedPlayers(seed))
            : withLeadIfNeeded(started, now));
  }

  // ---- A room without a playlist, in which the room admin changes from game to game.

  /** Whether the room plays one game at a time, not an evening of several or voted ones. */
  public boolean playsSingleGames() {
    return playlist.size() <= 1 && vote == null && !choice.isByVote();
  }

  /**
   * Puts the game in place of the current one. In the lobby it waits there for the start. During or
   * after a game that one is over without a result, and the new one is announced at once.
   */
  public Room withGameChangedBy(
      Nickname requester,
      String roundType,
      Map<String, Object> settings,
      Instant now,
      long seed,
      RoundStarter roundStarter) {
    requireAdmin(requester);
    if (!playsSingleGames()) {
      throw new RejectionException(
          "Das Spiel lässt sich nur wechseln, wenn der Abend keine Playlist hat.");
    }
    // The same game once more keeps what the room admin has set for it.
    boolean again = !playlist.isEmpty() && playlist.getFirst().roundType().equals(roundType);
    Room changed = again ? this : withPlaylist(List.of(new PlaylistEntry(roundType, settings, 1)));
    return match == null
        ? changed
        : changed
            .withRating(ratings, null)
            .withMatch(null)
            .startedBy(requester, now, seed, roundStarter);
  }

  public boolean hasOnePersonAmongBots() {
    return players.size() > 1 && players.stream().filter(Player::isHuman).count() == 1;
  }

  public boolean hasThinkingBots() {
    return players.stream().anyMatch(player -> player.isBot() && player.bot().thinks());
  }

  public Room withBotsAtLevel(BotLevel level) {
    return withPlayers(
        players.stream().map(player -> player.isBot() ? player.withLevel(level) : player).toList());
  }

  // ---- The vote of the players for the games, before the evening.

  public Room withGameChoiceSetBy(Nickname requester, GameChoice changed) {
    requireAdmin(requester);
    requireLobbyForTheEveningSettings();
    changed.check();
    return new Room(
        code,
        players,
        adminHandoverAt,
        nobodyConnectedSince,
        playlist,
        match,
        openedAt,
        lastActivityAt,
        maxPlayers,
        look,
        order,
        preview,
        advance,
        changed,
        vote,
        ratings,
        rating,
        directors);
  }

  /** Whether the room admin starting the evening first opens the vote for its games. */
  public boolean startsWithAVote() {
    return phase() == RoomPhase.LOBBY && choice.isByVote();
  }

  public Room withVoteOpenedBy(
      Nickname requester, List<PlaylistEntry> candidates, Instant now, long seed) {
    requireAdmin(requester);
    if (!startsWithAVote()) {
      throw new RejectionException("Gerade lässt sich keine Abstimmung starten.");
    }
    if (candidates.isEmpty()) {
      throw new RejectionException("Zurzeit steht kein Spiel zur Wahl.");
    }
    requireConnectedPlayerInEveryTeam();
    return withVote(GameVote.opened(choice, candidates, now, seed));
  }

  public Room withVotesBy(Nickname player, List<String> games, boolean done, Instant now) {
    requireVote();
    requirePlaying(player);
    return withVote(vote.withBallot(player, games, done)).withVoteClosedIfEveryoneIsDone(now);
  }

  public Room withVoteClosedBy(Nickname requester, Instant now) {
    requireAdmin(requester);
    requireVote();
    if (vote.isClosed()) {
      throw new RejectionException("Die Abstimmung ist schon vorbei.");
    }
    return withVote(vote.closedAt(now));
  }

  public Room withVoteCancelledBy(Nickname requester) {
    requireAdmin(requester);
    requireVote();
    return withVote(null);
  }

  /** When the time for the vote is up. */
  public Optional<Instant> voteEndsAt() {
    return phase() == RoomPhase.VOTE && !vote.isClosed()
        ? Optional.of(vote.endsAt())
        : Optional.empty();
  }

  public RoomChange withVoteClosedIfDue(Instant now) {
    return RoomChange.withoutEffects(
        voteEndsAt().filter(end -> !now.isBefore(end)).isPresent()
            ? withVote(vote.closedAt(now))
            : this);
  }

  /**
   * When the evening starts by itself after the games that won were shown; empty while the room
   * admin moves the show on.
   */
  public Optional<Instant> votedEveningStartsAt() {
    return phase() == RoomPhase.VOTE && vote.isClosed() && advance == ShowAdvance.AUTOMATIC
        ? Optional.of(vote.closedAt().plus(VOTE_RESULT))
        : Optional.empty();
  }

  // With a team missing the evening waits for the room admin to start it.
  public RoomChange withVotedEveningStartedIfDue(
      Instant now, long seed, RoundStarter roundStarter, boolean withIntro) {
    Optional<Nickname> admin = admin();
    boolean due = votedEveningStartsAt().filter(start -> !now.isBefore(start)).isPresent();
    return RoomChange.withoutEffects(
        due && admin.isPresent() && missingTeams().isEmpty()
            ? startedBy(admin.get(), now, seed, roundStarter, withIntro)
            : this);
  }

  // Bots and players who are away hold nobody up.
  private Room withVoteClosedIfEveryoneIsDone(Instant now) {
    if (phase() != RoomPhase.VOTE || vote.isClosed()) {
      return this;
    }
    List<Player> voters = players.stream().filter(Room::isConnectedHuman).toList();
    return !voters.isEmpty() && voters.stream().allMatch(voter -> vote.isDone(voter.nickname()))
        ? withVote(vote.closedAt(now))
        : this;
  }

  // Its time ran on while the server was down, so the room is back in the lobby.
  private Room withoutRunningVote() {
    return phase() == RoomPhase.VOTE ? withVote(null) : this;
  }

  // After the last game nothing waits for the rating. Between games it ends once the evening goes
  // on.
  private Room withoutRatingOfTheLastGame() {
    return phase() == RoomPhase.RESULT ? withRating(ratings, null) : this;
  }

  private void requireVote() {
    if (phase() != RoomPhase.VOTE) {
      throw new RejectionException("Gerade läuft keine Abstimmung.");
    }
  }

  private void requireNoVote() {
    if (phase() == RoomPhase.VOTE) {
      throw new RejectionException("Während der Abstimmung lässt sich das nicht ändern.");
    }
  }

  private Room withVote(@Nullable GameVote changed) {
    return new Room(
        code,
        players,
        adminHandoverAt,
        nobodyConnectedSince,
        playlist,
        match,
        openedAt,
        lastActivityAt,
        maxPlayers,
        look,
        order,
        preview,
        advance,
        choice,
        changed,
        ratings,
        rating,
        directors);
  }

  // ---- The rating of a game by its players, right after it.

  /** The room admin may change it at any time; it applies from the end of the next game on. */
  public Room withRatingSettingsSetBy(Nickname requester, RatingSettings changed) {
    requireAdmin(requester);
    changed.check();
    return withRating(changed, rating);
  }

  /** Whether the players can rate the game that is just over. */
  public boolean isRatingOpen() {
    return rating != null && !rating.closed();
  }

  /** Whether this player can still rate the game; whoever did not play it cannot. */
  public boolean mayRate(Nickname player) {
    return isRatingOpen()
        && !isPaused()
        && match.takesPartInTheRound(player)
        && !rating.hasAnswerOf(player);
  }

  /** When the time to rate the game is up; empty while the evening is paused. */
  public Optional<Instant> ratingEndsAt() {
    return isRatingOpen() && !isPaused() ? Optional.of(rating.endsAt()) : Optional.empty();
  }

  /** Without stars the player does not want to rate the game. */
  public Room withGameRatedBy(
      Nickname player, @Nullable Integer stars, Instant now, RoundStarter roundStarter) {
    if (!mayRate(player)) {
      throw new RejectionException("Gerade kannst du kein Spiel bewerten.");
    }
    return withRating(ratings, rating.withAnswer(player, stars))
        .withRatingClosedIfEveryoneIsDone(now)
        .withNextRoundIfEveryConnectedPlayerIsReady(now, roundStarter);
  }

  public RoomChange withRatingClosedIfDue(Instant now, RoundStarter roundStarter) {
    return RoomChange.withoutEffects(
        ratingEndsAt().filter(end -> !now.isBefore(end)).isPresent()
            ? withRatingClosed(now).withNextRoundIfEveryConnectedPlayerIsReady(now, roundStarter)
            : this);
  }

  // Asks only if the game was played to its end by someone who is still there.
  private Room withRatingOpenedAfter(PlaylistEntry entry, Instant now) {
    if (!ratings.asked() || !match.isOver()) {
      return this;
    }
    Room asking = withRating(ratings, GameRating.openedAt(now, entry.roundType(), ratings));
    return asking.raters().findAny().isPresent() ? asking : this;
  }

  // Bots and players who are away hold nobody up.
  private Room withRatingClosedIfEveryoneIsDone(Instant now) {
    return isRatingOpen()
            && !isPaused()
            && raters().allMatch(player -> rating.hasAnswerOf(player.nickname()))
        ? withRatingClosed(now)
        : this;
  }

  private Stream<Player> raters() {
    return players.stream()
        .filter(Room::isConnectedHuman)
        .filter(player -> match.takesPartInTheRound(player.nickname()));
  }

  // The wheel or the reveal of the next game waited for the players to rate this one.
  private Room withRatingClosed(Instant now) {
    return withRating(ratings, rating.closedNow()).withLeadOnceTheRoundIsOver(now);
  }

  private Room withRating(RatingSettings changedSettings, @Nullable GameRating changedRating) {
    return new Room(
        code,
        players,
        adminHandoverAt,
        nobodyConnectedSince,
        playlist,
        match,
        openedAt,
        lastActivityAt,
        maxPlayers,
        look,
        order,
        preview,
        advance,
        choice,
        vote,
        changedSettings,
        changedRating,
        directors);
  }

  // ---- The lead before a round: the wheel spins, then the next game is revealed.

  private boolean hasLeads() {
    return order == EveningOrder.WHEEL || preview == EveningPreview.SURPRISE;
  }

  private Match withLeadIfNeeded(Match started, Instant now) {
    return hasLeads() ? started.pausedAt(now, PauseCause.LEAD) : started;
  }

  private boolean leadWaitsForTheRating() {
    return hasLeads() && isRatingOpen();
  }

  public boolean isInLead() {
    return eveningIsRunning() && match.pauses().isLead();
  }

  /** Whether the wheel spins in the running lead; with one entry left it is only revealed. */
  public boolean leadSpins() {
    return isInLead() && spinsBefore(upcomingIndex());
  }

  private boolean spinsBefore(int roundIndex) {
    return order == EveningOrder.WHEEL && playlist.size() - roundIndex > 1;
  }

  public Optional<Instant> leadStartedAt() {
    return isInLead() ? Optional.of(match.pauses().pausedSince()) : Optional.empty();
  }

  /** When the wheel stops and the next game is revealed to everyone. */
  public Optional<Instant> leadLandsAt() {
    return leadStartedAt().map(start -> leadSpins() ? start.plus(WHEEL_SPIN) : start);
  }

  /** When the lead ends and the card of the next round opens. */
  public Optional<Instant> leadEndsAt() {
    return leadLandsAt().map(lands -> lands.plus(REVEAL));
  }

  public RoomChange withLeadEndedIfDue(Instant now) {
    return leadEndsAt().filter(end -> !now.isBefore(end)).isPresent()
        ? RoomChange.withoutEffects(withMatch(match.resumedAt(now, missingTeams())))
        : RoomChange.withoutEffects(this);
  }

  /** The entry the round with this index plays. */
  public PlaylistEntry entryOfRound(int roundIndex) {
    return playlist.get(match.positionOf(roundIndex));
  }

  /**
   * Whether a participant may not see the game at this position yet: with surprises, everyone but
   * the room admin sees only the entries that have started, and the next one once the wheel stops.
   * The screen of a director is there for all to see, so it knows more only in the lobby, to plan.
   */
  public boolean isHiddenFrom(int position, Optional<Nickname> viewer, Instant now) {
    boolean maySee =
        viewer
            .filter(this::isAdmin)
            .filter(admin -> match == null || !isDirector(admin))
            .isPresent();
    if (preview != EveningPreview.SURPRISE || maySee) {
      return false;
    }
    return !revealedPositions(now).contains(position);
  }

  private List<Integer> revealedPositions(Instant now) {
    if (match == null) {
      return List.of();
    }
    return match.order().subList(0, upcomingIndex() + (upcomingIsRevealed(now) ? 1 : 0));
  }

  /**
   * Whether the next game is revealed: in the round break after the intro, once the wheel stops.
   */
  public boolean upcomingIsRevealed(Instant now) {
    return phase() == RoomPhase.ROUND_BREAK
        && !isInIntro()
        && !leadWaitsForTheRating()
        && leadLandsAt().filter(lands -> now.isBefore(lands)).isEmpty();
  }

  /**
   * The fields of the wheel in playlist order: the positions not started yet, in the intro and in a
   * lead in which the wheel spins. Empty without the wheel.
   */
  public List<Integer> wheelFields() {
    if (order != EveningOrder.WHEEL || !(leadSpins() || isInIntro())) {
      return List.of();
    }
    return match.order().subList(upcomingIndex(), playlist.size()).stream().sorted().toList();
  }

  public boolean isInIntro() {
    return eveningIsRunning() && match.pauses().isIntro();
  }

  public Optional<Instant> introEndsAt() {
    return greetingStartsAt().map(start -> start.plus(GREETING.multipliedBy(greetings().size())));
  }

  public Optional<Instant> greetingStartsAt() {
    return isInIntro()
        ? Optional.of(match.pauses().pausedSince().plus(redCarpetDuration()))
        : Optional.empty();
  }

  public List<Greeting> greetings() {
    return isInIntro() ? match.pauses().greetings() : List.of();
  }

  public RoomChange withWaveBy(Nickname player, Instant now) {
    if (!greetedAt(now).equals(Optional.of(player))) {
      throw new RejectionException("Du wirst gerade nicht begrüßt.");
    }
    return RoomChange.light(this, List.of(new MatchEffect.Waved(player, now)));
  }

  private Duration redCarpetDuration() {
    return INTRO_OPENING.plus(INTRO_ARRIVAL.multipliedBy(players.size())).plus(INTRO_CLOSING);
  }

  private Optional<Nickname> greetedAt(Instant now) {
    return greetingStartsAt()
        .filter(start -> !now.isBefore(start))
        .map(start -> Duration.between(start, now).dividedBy(GREETING))
        .filter(index -> index < greetings().size())
        .map(index -> greetings().get(index.intValue()).nickname());
  }

  private List<Greeting> greetingsOfTheConnectedPlayers(long seed) {
    List<Player> connected = players.stream().filter(Player::connected).toList();
    List<Integer> sentences = Greeting.sentenceNumbers(connected.size(), GREETING_SENTENCES, seed);
    return IntStream.range(0, connected.size())
        .mapToObj(index -> new Greeting(connected.get(index).nickname(), sentences.get(index)))
        .toList();
  }

  public RoomChange withIntroEndedIfDue(Instant now) {
    return advance == ShowAdvance.AUTOMATIC && introIsOverAt(now)
        ? RoomChange.withoutEffects(withIntroOverAt(now))
        : RoomChange.withoutEffects(this);
  }

  private boolean introIsOverAt(Instant now) {
    return introEndsAt().filter(end -> !now.isBefore(end)).isPresent();
  }

  /** Whether the show stands still until the room admin moves it on with "Weiter". */
  public boolean waitsForTheRoomAdmin(Instant now) {
    return (isInStandings() && standingsEndAt().isEmpty())
        || (advance == ShowAdvance.MANUAL && introIsOverAt(now));
  }

  public boolean isInStandings() {
    return eveningIsRunning() && match.pauses().isStandings();
  }

  /** When the show goes on after a result; empty while it waits for the room admin. */
  public Optional<Instant> standingsEndAt() {
    return isInStandings() ? Optional.ofNullable(match.pauses().endsAt()) : Optional.empty();
  }

  public RoomChange withStandingsEndedIfDue(Instant now, RoundStarter roundStarter) {
    if (standingsEndAt().filter(end -> !now.isBefore(end)).isEmpty()) {
      return RoomChange.withoutEffects(this);
    }
    return pausedIfATeamWentMissing(movedOnAt(now, roundStarter), now);
  }

  /** Whether a new question stands there to be read; its time does not run yet. */
  public boolean isInReading() {
    return eveningIsRunning() && match.pauses().isReading();
  }

  public Optional<Instant> readingEndsAt() {
    return isInReading() ? Optional.ofNullable(match.pauses().endsAt()) : Optional.empty();
  }

  public RoomChange withReadingEndedIfDue(Instant now, RoundStarter roundStarter) {
    if (readingEndsAt().filter(end -> !now.isBefore(end)).isEmpty()) {
      return RoomChange.withoutEffects(this);
    }
    return pausedIfATeamWentMissing(
        resumedWithout(match.pauses().resumedWithout(), now, roundStarter), now);
  }

  /**
   * Gives everyone a moment to read the question if it has just appeared since {@code before}, or
   * if a break came before any of its time had run: then nobody has had it in view meanwhile.
   */
  public Room withReadingTimeSince(Room before, Instant now, Duration reading) {
    if (!reading.isPositive() || phase() != RoomPhase.ROUND || isPaused()) {
      return this;
    }
    return match
        .round()
        .questionStartsAt()
        .filter(start -> before.hasYetToShowTheQuestionFrom(start, match.roundIndex(), now))
        .map(start ->
            withMatch(
                match
                    .pausedAt(match.questionStartsAt().orElseThrow(), PauseCause.READING)
                    .withPauseEndingAt(now.plus(reading), match.pauses().resumedWithout())))
        .orElse(this);
  }

  private boolean hasYetToShowTheQuestionFrom(Instant start, int roundIndex, Instant now) {
    boolean showsIt =
        phase() == RoomPhase.ROUND
            && match.roundIndex() == roundIndex
            && match.round().questionStartsAt().equals(Optional.of(start));
    return !showsIt || (isInBreak() && roundTimeAt(now).equals(start));
  }

  private static RoomChange pausedIfATeamWentMissing(RoomChange change, Instant now) {
    return new RoomChange(change.room().withPauseIfATeamIsMissing(now), change.effects());
  }

  private RoomChange movedOnAt(Instant now, RoundStarter roundStarter) {
    if (isInIntro()) {
      return RoomChange.withoutEffects(
          withIntroOverAt(now).withNextRoundIfEveryConnectedPlayerIsReady(now, roundStarter));
    }
    return withMomentOverAt(now).withRoundEventsDueAt(now);
  }

  private Room withMomentOverAt(Instant now) {
    return withMatch(match.resumedAt(now, match.pauses().resumedWithout()));
  }

  private Room withIntroOverAt(Instant now) {
    return withMatch(withLeadIfNeeded(match.resumedAt(now, missingTeams()), now));
  }

  public RoomChange withRoundActionBy(
      Nickname player, RoundAction action, RoundInput input, Instant now) {
    requireNotPaused();
    if (action.roomAdminOnly()) {
      requireAdmin(player);
    }
    if (!allows(player, action)) {
      throw new RejectionException("Das ist gerade nicht erlaubt.");
    }
    RoundInput trimmed = withTextTrimmed(input);
    requireAcceptableText(trimmed.text(), action.maxInputLength());
    match.round().checkInput(player, action, trimmed);
    return withRoundEvent(new PlayerActed(player, action, trimmed, roundTimeAt(now)), now);
  }

  private static RoundInput withTextTrimmed(RoundInput input) {
    return new RoundInput(
        input.text() == null ? null : input.text().strip(), input.choice(), input.durationMillis());
  }

  private static void requireAcceptableText(String text, int maxLength) {
    if (text == null) {
      return;
    }
    if (text.isEmpty()) {
      throw new RejectionException("Bitte gib eine Antwort ein.");
    }
    if (text.length() > maxLength) {
      throw new RejectionException("Die Eingabe ist zu lang.");
    }
  }

  public Room withReadyDeclaredBy(Nickname player, Instant now, RoundStarter roundStarter) {
    requireRoundBreak();
    requireNotPaused();
    requirePlaying(player);
    return withMatch(match.withReady(player))
        .withNextRoundIfEveryConnectedPlayerIsReady(now, roundStarter);
  }

  public Room withNextRoundIfEveryConnectedPlayerIsReady(Instant now, RoundStarter roundStarter) {
    return phase() == RoomPhase.ROUND_BREAK
            && !isPaused()
            && !isRatingOpen()
            && everyConnectedPlayerIsReady()
        ? withNextRound(now, roundStarter)
        : this;
  }

  public Room withNextRoundStartedBy(Nickname requester, Instant now, RoundStarter roundStarter) {
    requireAdmin(requester);
    requireRoundBreak();
    requireNotPaused();
    return leadWaitsForTheRating() ? withRatingClosed(now) : withNextRound(now, roundStarter);
  }

  public Room pausedBy(Nickname requester, Instant now) {
    requireAdmin(requester);
    return pausedAt(now);
  }

  public Room pausedAt(Instant now) {
    requireRunningEvening();
    if (isInAPassingMoment()) {
      return withMatch(match.withPauseCause(PauseCause.ROOM_ADMIN));
    }
    if (isPaused()) {
      throw new RejectionException("Das Spiel ist schon angehalten.");
    }
    return withMatch(match.pausedAt(now, PauseCause.ROOM_ADMIN));
  }

  public RoomChange resumedBy(Nickname requester, Instant now, RoundStarter roundStarter) {
    return resumedBy(requester, now, roundStarter, Duration.ZERO);
  }

  /**
   * Ends the pause. A break, for which everyone sits in the talk show corner, ends only once
   * everyone is back at the game: {@code wayBack} later, and all time stands still until then.
   */
  public RoomChange resumedBy(
      Nickname requester, Instant now, RoundStarter roundStarter, Duration wayBack) {
    requireAdmin(requester);
    return resumedAt(now, roundStarter, wayBack);
  }

  public RoomChange resumedAt(Instant now, RoundStarter roundStarter, Duration wayBack) {
    if (!isPaused()) {
      throw new RejectionException("Das Spiel ist nicht angehalten.");
    }
    if (isInStandings()) {
      return movedOnAt(now, roundStarter);
    }
    if (isInBreak() && wayBack.isPositive()) {
      return RoomChange.withoutEffects(
          match.pauses().isEnding()
              ? this
              : withMatch(match.withPauseEndingAt(now.plus(wayBack), missingTeams())));
    }
    return resumedWithout(missingTeams(), now, roundStarter);
  }

  /** Ends a break for the site admin, who does not move the scenes of the show itself on. */
  public RoomChange withBreakEndedBySiteAdmin(
      Instant now, RoundStarter roundStarter, Duration wayBack) {
    if (!isInBreak()) {
      throw new RejectionException("Das Spiel ist nicht angehalten.");
    }
    return resumedAt(now, roundStarter, wayBack);
  }

  public boolean canBePaused() {
    return eveningIsRunning() && (!isPaused() || isInAPassingMoment());
  }

  /** Whether the show only takes its time around a question and goes on by itself. */
  public boolean isInAPassingMoment() {
    return isInReading() || standingsEndAt().isPresent();
  }

  public boolean canBeResumed() {
    return isInBreak() && !match.pauses().isEnding();
  }

  /** Whether the evening pauses for a break, not for a scene of the show itself. */
  public boolean isInBreak() {
    return isPaused() && !isInIntro() && !isInLead() && !isInReading() && !isInStandings();
  }

  /** When everyone is back from the break, once the room admin has ended it. */
  public Optional<Instant> breakEndsAt() {
    return isInBreak() ? Optional.ofNullable(match.pauses().endsAt()) : Optional.empty();
  }

  public RoomChange withBreakEndedIfDue(Instant now, RoundStarter roundStarter) {
    if (breakEndsAt().filter(end -> !now.isBefore(end)).isEmpty()) {
      return RoomChange.withoutEffects(this);
    }
    // A team that was lost only on the way back pauses the evening again.
    return pausedIfATeamWentMissing(
        resumedWithout(match.pauses().resumedWithout(), now, roundStarter), now);
  }

  private RoomChange resumedWithout(List<Team> missing, Instant now, RoundStarter roundStarter) {
    Room resumed =
        (isInIntro() ? withIntroOverAt(now) : withMatch(match.resumedAt(now, missing)))
            .withNextRoundIfEveryConnectedPlayerIsReady(now, roundStarter);
    return match.pauses().turnEndsOnResume()
        ? resumed.withRoundEvent(new TimeUp(resumed.roundTimeAt(now)), now)
        : RoomChange.withoutEffects(resumed);
  }

  public Room withRoundSkippedBy(Nickname requester, Instant now) {
    requireAdmin(requester);
    if (phase() != RoomPhase.ROUND) {
      throw new RejectionException("Gerade läuft keine Runde.");
    }
    Room playing = isInStandings() || isInReading() ? withMomentOverAt(now) : this;
    return playing.withMatch(playing.match.withRoundSkipped()).withLeadOnceTheRoundIsOver(now);
  }

  public RoomChange withScoreCorrectedBy(Nickname requester, Team team, int amount) {
    requireAdmin(requester);
    requireRunningEvening();
    if (amount == 0) {
      throw new RejectionException("Eine Korrektur braucht einen Betrag ungleich 0.");
    }
    int correctedScore = match.scores().get(team) + amount;
    if (correctedScore < 0 || correctedScore > MAX_SCORE) {
      throw new RejectionException("Der Punktestand muss danach zwischen 0 und 99 999 liegen.");
    }
    return new RoomChange(
        withMatch(match.withScoreCorrected(team, amount)),
        List.of(
            new MatchEffect.ScoreChanged(team, correctedScore),
            new MatchEffect.ScoreCorrected(team, amount)));
  }

  public boolean allows(Nickname player, RoundAction action) {
    if (isPaused()) {
      return false;
    }
    return action.roomAdminOnly()
        ? isAdmin(player) && phase() == RoomPhase.ROUND && match.round().allows(player, action)
        : mayActInTheRound(player, action);
  }

  public Room withNewEveningPreparedBy(Nickname requester) {
    requireAdmin(requester);
    if (phase() != RoomPhase.RESULT) {
      throw new RejectionException(
          "Ein neuer Abend lässt sich erst nach dem Ergebnis vorbereiten.");
    }
    Room lobby = withRating(ratings, null).withMatch(null).withVote(null);
    return vote == null
        ? lobby
        : lobby.withPlaylist(playlist.subList(0, playlist.size() - vote.winners().size()));
  }

  public RoomChange withRoundTimeUpIfDue(Instant now) {
    return withRoundTimeUpIfDue(now, Duration.ZERO);
  }

  /**
   * Tells the round that its time is up, once the show has held after a result: until the room
   * admin moves on or, if the show goes on by itself, for {@code standings}.
   */
  public RoomChange withRoundTimeUpIfDue(Instant now, Duration standings) {
    return withRoundTimeUpIfDue(now, room -> room.heldForStandingsIfDue(now, standings));
  }

  // A wake-up due at the same moment as the end of the time limit comes first.
  private RoomChange withRoundTimeUpIfDue(Instant now, Function<Room, Optional<Room>> hold) {
    Optional<Instant> deadline = dueAt(roundDeadline(), now);
    if (deadline.isEmpty()) {
      return RoomChange.withoutEffects(this);
    }
    RoomChange woken = withRoundWakeUpIfDue(deadline.get(), hold);
    return inSequence(woken, woken.room().withRoundTimeUpOnlyIfDue(now, hold));
  }

  private RoomChange withRoundTimeUpOnlyIfDue(Instant now, Function<Room, Optional<Room>> hold) {
    if (dueAt(roundDeadline(), now).isEmpty()) {
      return RoomChange.withoutEffects(this);
    }
    return hold.apply(this)
        .map(RoomChange::withoutEffects)
        .orElseGet(
            () -> withRoundEvent(new TimeUp(match.round().timeLimit().orElseThrow().end()), now));
  }

  public RoomChange withRoundWakeUpIfDue(Instant now) {
    return withRoundWakeUpIfDue(now, Duration.ZERO);
  }

  public RoomChange withRoundWakeUpIfDue(Instant now, Duration standings) {
    return withRoundWakeUpIfDue(now, room -> room.heldForStandingsIfDue(now, standings));
  }

  private RoomChange withRoundWakeUpIfDue(Instant now, Function<Room, Optional<Room>> hold) {
    if (dueAt(roundWakeUp(), now).isEmpty()) {
      return RoomChange.withoutEffects(this);
    }
    return hold.apply(this)
        .map(RoomChange::withoutEffects)
        .orElseGet(() -> withRoundEvent(new WakeUp(match.round().wakeUpAt().orElseThrow()), now));
  }

  // Once the show moved on, what fell due while it stood still happens at once.
  private RoomChange withRoundEventsDueAt(Instant now) {
    RoomChange timedUp = withRoundTimeUpIfDue(now, room -> Optional.empty());
    return inSequence(timedUp, timedUp.room().withRoundWakeUpIfDue(now, room -> Optional.empty()));
  }

  // Held exactly where the result ends, so that the next question gets its full time.
  private Optional<Room> heldForStandingsIfDue(Instant now, Duration standings) {
    if (advance == ShowAdvance.AUTOMATIC && !standings.isPositive()) {
      return Optional.empty();
    }
    return match
        .resultEndsAt()
        .filter(end -> !now.isBefore(end))
        .map(end -> match.pausedAt(end, PauseCause.STANDINGS))
        .map(held ->
            advance == ShowAdvance.MANUAL
                ? held
                : held.withPauseEndingAt(now.plus(standings), held.pauses().resumedWithout()))
        .map(this::withMatch);
  }

  private Optional<Instant> dueAt(Optional<Instant> moment, Instant now) {
    return isPaused() ? Optional.empty() : moment.filter(due -> !now.isBefore(due));
  }

  private static RoomChange inSequence(RoomChange first, RoomChange then) {
    return new RoomChange(
        then.room(), Stream.concat(first.effects().stream(), then.effects().stream()).toList());
  }

  public boolean isAbandonedAt(Instant now) {
    return abandonedAt().filter(moment -> !now.isBefore(moment)).isPresent();
  }

  public Optional<Instant> abandonedAt() {
    return Optional.ofNullable(nobodyConnectedSince).map(since -> since.plus(ABANDONMENT_LIMIT));
  }

  public Optional<Instant> roundDeadline() {
    return roundTimeLimit().map(TimeLimit::end);
  }

  public Optional<Instant> roundWakeUp() {
    return phase() == RoomPhase.ROUND ? match.wakeUpAt() : Optional.empty();
  }

  /** The signal of the round in server time; nothing while paused, when its time is not known. */
  public Optional<Instant> roundSignal() {
    return phase() == RoomPhase.ROUND && !isPaused() ? match.signalAt() : Optional.empty();
  }

  public Optional<TimeLimit> roundTimeLimit() {
    return phase() == RoomPhase.ROUND ? match.timeLimit() : Optional.empty();
  }

  public boolean isPaused() {
    return eveningIsRunning() && match.pauses().isPaused();
  }

  public List<Team> missingTeams() {
    return Arrays.stream(Team.values())
        .filter(team ->
            players.stream().noneMatch(player -> player.team() == team && player.connected()))
        .toList();
  }

  public RoomPhase phase() {
    if (match == null) {
      return vote == null ? RoomPhase.LOBBY : RoomPhase.VOTE;
    }
    if (match.hasARound() && !match.isOver()) {
      return RoomPhase.ROUND;
    }
    return upcomingIndex() < playlist.size() ? RoomPhase.ROUND_BREAK : RoomPhase.RESULT;
  }

  public Optional<PlaylistEntry> upcomingEntry() {
    return phase() == RoomPhase.ROUND_BREAK
        ? Optional.of(entryOfRound(upcomingIndex()))
        : Optional.empty();
  }

  public Optional<Team> winner() {
    return phase() == RoomPhase.RESULT ? match.leader() : Optional.empty();
  }

  public Optional<Team> teamOf(Nickname nickname) {
    return players.stream()
        .filter(player -> player.nickname().equals(nickname))
        .map(Player::team)
        .findFirst();
  }

  private boolean isAtTurn(Nickname player) {
    return mayActInTheRound(player) && !everyOtherParticipantMayActToo(player);
  }

  private boolean everyOtherParticipantMayActToo(Nickname player) {
    return allMayActInTheRound(
        participantsInTheRoom().filter(participant -> !participant.equals(player)).toList());
  }

  // Players who joined during the round take no part in it and do not count.
  public boolean everyParticipantMayAct() {
    return phase() == RoomPhase.ROUND && allMayActInTheRound(participantsInTheRoom().toList());
  }

  private Stream<Nickname> participantsInTheRoom() {
    return match.turnOrder().lineUp().values().stream()
        .flatMap(List::stream)
        .filter(this::isInTheRoom);
  }

  private boolean allMayActInTheRound(List<Nickname> participants) {
    return !participants.isEmpty() && participants.stream().allMatch(this::mayActInTheRound);
  }

  // An action only for the room admin makes nobody at turn.
  private boolean mayActInTheRound(Nickname player) {
    return Arrays.stream(RoundAction.values())
        .filter(action -> !action.roomAdminOnly())
        .anyMatch(action -> mayActInTheRound(player, action));
  }

  private boolean mayActInTheRound(Nickname player, RoundAction action) {
    return phase() == RoomPhase.ROUND
        && match.takesPartInTheRound(player)
        && match.round().allows(player, action);
  }

  private Map<Team, List<Nickname>> teams() {
    return Team.perTeam(team ->
        players.stream().filter(player -> player.team() == team).map(Player::nickname).toList());
  }

  private Instant roundTimeAt(Instant now) {
    return match.pauses().roundTimeAt(now);
  }

  private RoomChange withRoundEvent(RoundEvent event, Instant now) {
    PlaylistEntry entry = entryOfRound(match.roundIndex());
    RoundStep<Match> step = match.after(event, entry.multiplier());
    return new RoomChange(
        withMatch(step.state()).withRatingOpenedAfter(entry, now).withLeadOnceTheRoundIsOver(now),
        effectsOf(entry, step, step.state()),
        step.light());
  }

  private Room withLeadOnceTheRoundIsOver(Instant now) {
    return phase() == RoomPhase.ROUND_BREAK && !isPaused() && !isRatingOpen()
        ? withMatch(withLeadIfNeeded(match, now))
        : this;
  }

  private List<MatchEffect> effectsOf(PlaylistEntry entry, RoundStep<Match> step, Match after) {
    return Stream.<MatchEffect>concat(
            step.effects().stream()
                .map(effect -> new MatchEffect.OfRound(entry.roundType(), effect)),
            Arrays.stream(Team.values())
                .filter(team -> !after.scores().get(team).equals(match.scores().get(team)))
                .map(team -> new MatchEffect.ScoreChanged(team, after.scores().get(team))))
        .toList();
  }

  private int upcomingIndex() {
    return match.roundIndex() + 1;
  }

  private boolean everyConnectedPlayerIsReady() {
    List<Player> connected = players.stream().filter(Room::isConnectedHuman).toList();
    return !connected.isEmpty()
        && connected.stream().allMatch(player -> match.ready().contains(player.nickname()));
  }

  private Room withNextRound(Instant now, RoundStarter roundStarter) {
    return withRating(ratings, null)
        .withMatch(
            match.withNextRound(
                entryOfRound(upcomingIndex()),
                playsIn(entryOfRound(upcomingIndex()), roundStarter),
                now,
                roundStarter));
  }

  private Room withPauseIfATeamIsMissing(Instant now) {
    return eveningIsRunning() && match.pauses().isDueFor(missingTeams())
        ? withMatch(match.pausedAt(now, PauseCause.MISSING_TEAM))
        : this;
  }

  private Room withTeamsBackNoted() {
    return withRunningEveningChanged(evening -> evening.withTeamsBack(missingTeams()));
  }

  private Room withRunningEveningChanged(UnaryOperator<Match> change) {
    return eveningIsRunning() ? withMatch(change.apply(match)) : this;
  }

  private boolean eveningIsRunning() {
    return phase() == RoomPhase.ROUND || phase() == RoomPhase.ROUND_BREAK;
  }

  private Room withMatch(Match changedMatch) {
    return new Room(
        code,
        players,
        adminHandoverAt,
        nobodyConnectedSince,
        playlist,
        changedMatch,
        openedAt,
        lastActivityAt,
        maxPlayers,
        look,
        order,
        preview,
        advance,
        choice,
        vote,
        ratings,
        rating,
        directors);
  }

  private Room without(Nickname nickname) {
    boolean adminLeft = isAdmin(nickname);
    Room remaining =
        withPeople(
            players.stream().filter(player -> !player.nickname().equals(nickname)).toList(),
            directors.stream().filter(each -> !each.nickname().equals(nickname)).toList());
    if (phase() == RoomPhase.VOTE) {
      remaining = remaining.withVote(vote.withoutBallotOf(nickname));
    }
    return adminLeft
        ? remaining.withAdminHandoverAt(null).withAdminRoleForTheConnectedPlayerLongestInTheRoom()
        : remaining;
  }

  private Room withoutAdmin() {
    return withPeople(
        players.stream().map(player -> player.withAdmin(false)).toList(),
        directors.stream().map(director -> director.withAdmin(false)).toList());
  }

  // A director only if no player is there: the one who comes next then finds a room admin.
  private Room withAdminRoleForTheConnectedPlayerLongestInTheRoom() {
    return Stream.concat(
            players.stream().filter(Room::isConnectedHuman).map(Player::nickname),
            directors.stream().filter(Director::connected).map(Director::nickname))
        .findFirst()
        .map(this::withAdminRoleFor)
        .orElse(this);
  }

  private Room withAdminRoleFor(Nickname nickname) {
    return withPersonChanged(
        nickname, player -> player.withAdmin(true), director -> director.withAdmin(true));
  }

  private Room withConnected(Nickname nickname, boolean connected) {
    return withPersonChanged(
        nickname,
        player -> player.withConnected(connected),
        director -> director.withConnected(connected));
  }

  private Room withPersonChanged(
      Nickname nickname, UnaryOperator<Player> change, UnaryOperator<Director> directorChange) {
    return withPeople(
        players.stream()
            .map(player -> player.nickname().equals(nickname) ? change.apply(player) : player)
            .toList(),
        directors.stream()
            .map(director ->
                director.nickname().equals(nickname) ? directorChange.apply(director) : director)
            .toList());
  }

  private Room withPlayerChanged(Nickname nickname, UnaryOperator<Player> change) {
    return withPersonChanged(nickname, change, UnaryOperator.identity());
  }

  private Room withPlayers(List<Player> changedPlayers) {
    return withPeople(changedPlayers, directors);
  }

  private Room withPeople(List<Player> changedPlayers, List<Director> changedDirectors) {
    return new Room(
        code,
        changedPlayers,
        adminHandoverAt,
        anyoneConnected(changedPlayers, changedDirectors) ? null : nobodyConnectedSince,
        playlist,
        match,
        openedAt,
        lastActivityAt,
        maxPlayers,
        look,
        order,
        preview,
        advance,
        choice,
        vote,
        ratings,
        rating,
        changedDirectors);
  }

  private Room withAdminHandoverAt(Instant moment) {
    return new Room(
        code,
        players,
        moment,
        nobodyConnectedSince,
        playlist,
        match,
        openedAt,
        lastActivityAt,
        maxPlayers,
        look,
        order,
        preview,
        advance,
        choice,
        vote,
        ratings,
        rating,
        directors);
  }

  private Room withPauseOfARunningEveningAt(Instant moment) {
    if (isInIntro() || isInLead() || isInAPassingMoment() || breakEndsAt().isPresent()) {
      return withMatch(match.withPauseCause(PauseCause.RESTART));
    }
    return eveningIsRunning() && !isPaused()
        ? withMatch(match.pausedAt(moment, PauseCause.RESTART))
        : this;
  }

  private Room withAdminHandoverPostponedBy(Duration duration) {
    return adminHandoverAt == null ? this : withAdminHandoverAt(adminHandoverAt.plus(duration));
  }

  private Room withAbandonmentNoted(Instant now) {
    return anyoneConnected(players, directors) || nobodyConnectedSince != null
        ? this
        : withNobodyConnectedSince(now);
  }

  private Room withNobodyConnectedSince(Instant moment) {
    return new Room(
        code,
        players,
        adminHandoverAt,
        moment,
        playlist,
        match,
        openedAt,
        lastActivityAt,
        maxPlayers,
        look,
        order,
        preview,
        advance,
        choice,
        vote,
        ratings,
        rating,
        directors);
  }

  private Room withPlaylistEdited(Consumer<List<PlaylistEntry>> edit) {
    requireNoVote();
    if (match != null) {
      throw new RejectionException("Während des Abends lässt sich die Playlist nicht ändern.");
    }
    var changedPlaylist = new ArrayList<>(playlist);
    edit.accept(changedPlaylist);
    return withPlaylist(changedPlaylist);
  }

  private Room withPlaylist(List<PlaylistEntry> changedPlaylist) {
    return new Room(
        code,
        players,
        adminHandoverAt,
        nobodyConnectedSince,
        List.copyOf(changedPlaylist),
        match,
        openedAt,
        lastActivityAt,
        maxPlayers,
        look,
        order,
        preview,
        advance,
        choice,
        vote,
        ratings,
        rating,
        directors);
  }

  public void requireAdmin(Nickname requester) {
    if (!isAdmin(requester)) {
      throw new RejectionException("Das darf nur der Raum-Admin.");
    }
  }

  private void requireRunningEvening() {
    if (!eveningIsRunning()) {
      throw new RejectionException("Gerade läuft kein Abend.");
    }
  }

  private void requireNotPaused() {
    if (isInReading()) {
      throw new RejectionException("Lest erst die Frage. Gleich könnt ihr antworten.");
    }
    if (isPaused()) {
      throw new RejectionException("Das Spiel ist angehalten.");
    }
  }

  private void requireRoundBreak() {
    if (phase() != RoomPhase.ROUND_BREAK) {
      throw new RejectionException("Gerade ist keine Rundenpause.");
    }
  }

  private void requireConnectedPlayerInEveryTeam() {
    missingTeams().stream()
        .findFirst()
        .ifPresent(team -> {
          throw new RejectionException(
              "Team %s braucht noch einen verbundenen Spieler.".formatted(team.displayName()));
        });
  }

  private void requireEntryAt(int position) {
    if (position < 0 || position >= playlist.size()) {
      throw new RejectionException("Diesen Eintrag gibt es nicht.");
    }
  }

  private boolean isInTheRoom(Nickname nickname) {
    return players.stream().anyMatch(player -> player.nickname().equals(nickname));
  }

  // Bots sit out the rounds of types they cannot play.
  private Predicate<Nickname> playsIn(PlaylistEntry entry, RoundStarter roundStarter) {
    boolean botsCanPlay = roundStarter.botsCanPlay(entry.roundType());
    boolean thinkingBotsCanPlay = roundStarter.thinkingBotsCanPlay(entry);
    return nickname ->
        isConnected(nickname)
            && levelOf(nickname)
                .map(level -> level.thinks() ? thinkingBotsCanPlay : botsCanPlay)
                .orElse(true);
  }

  private static boolean anyoneConnected(List<Player> players, List<Director> directors) {
    return players.stream().anyMatch(Room::isConnectedHuman)
        || directors.stream().anyMatch(Director::connected);
  }

  private static boolean isConnectedHuman(Player player) {
    return player.connected() && player.isHuman();
  }

  private Optional<BotLevel> levelOf(Nickname nickname) {
    return players.stream()
        .filter(player -> player.nickname().equals(nickname))
        .findFirst()
        .flatMap(player -> Optional.ofNullable(player.bot()));
  }

  private boolean isBot(Nickname nickname) {
    return players.stream()
        .anyMatch(player -> player.nickname().equals(nickname) && player.isBot());
  }

  /**
   * The bots of the running round with the moment of their next move, in server time.
   *
   * @param mind the language model behind the thinking bots of this room
   */
  public List<BotTurn> botTurns(BotMind mind) {
    if (phase() != RoomPhase.ROUND || isPaused()) {
      return List.of();
    }
    return players.stream()
        .filter(Player::isBot)
        .filter(player -> match.takesPartInTheRound(player.nickname()))
        .flatMap(player ->
            match.round().botMove(player.nickname(), player.bot(), mind).stream()
                .map(move -> new BotTurn(player.nickname(), match.pauses().shifted(move.at()))))
        .toList();
  }

  /** The bot makes its next move, if its moment has come and the round still allows it. */
  public RoomChange withBotMoveIfDue(Nickname bot, Instant now, BotMind mind) {
    Optional<Player> player =
        players.stream().filter(each -> each.nickname().equals(bot)).findFirst();
    if (player.isEmpty()
        || player.get().isHuman()
        || phase() != RoomPhase.ROUND
        || isPaused()
        || !match.takesPartInTheRound(bot)) {
      return RoomChange.withoutEffects(this);
    }
    Optional<BotMove> move = match.round().botMove(bot, player.get().bot(), mind);
    if (move.isEmpty()
        || match.pauses().shifted(move.get().at()).isAfter(now)
        || !allows(bot, move.get().action())) {
      return RoomChange.withoutEffects(this);
    }
    try {
      return withRoundActionBy(bot, move.get().action(), move.get().input(), now);
    } catch (RejectionException refused) {
      return RoomChange.withoutEffects(this);
    }
  }

  private boolean isConnected(Nickname nickname) {
    return Stream.concat(
            players.stream().filter(Player::connected).map(Player::nickname),
            directors.stream().filter(Director::connected).map(Director::nickname))
        .anyMatch(nickname::equals);
  }

  private boolean isDirector(Nickname nickname) {
    return directors.stream().anyMatch(director -> director.nickname().equals(nickname));
  }

  private Optional<Nickname> admin() {
    return Stream.concat(
            players.stream().filter(Player::admin).map(Player::nickname),
            directors.stream().filter(Director::admin).map(Director::nickname))
        .findFirst();
  }

  private boolean hasAdmin() {
    return admin().isPresent();
  }

  public boolean isAdmin(Nickname nickname) {
    return admin().filter(nickname::equals).isPresent();
  }
}
