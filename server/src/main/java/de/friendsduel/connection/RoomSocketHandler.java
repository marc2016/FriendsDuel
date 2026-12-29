package de.friendsduel.connection;

import de.friendsduel.account.Account;
import de.friendsduel.account.AccountSessions;
import de.friendsduel.account.Accounts;
import de.friendsduel.protocol.AcceptAnnouncement;
import de.friendsduel.protocol.ActInRound;
import de.friendsduel.protocol.AddBot;
import de.friendsduel.protocol.AddPlaylistEntry;
import de.friendsduel.protocol.AdminLogEntryView;
import de.friendsduel.protocol.AdminLogView;
import de.friendsduel.protocol.AnnouncementSent;
import de.friendsduel.protocol.AppointRoomAdmin;
import de.friendsduel.protocol.BeginReport;
import de.friendsduel.protocol.BlockAccount;
import de.friendsduel.protocol.Buzz;
import de.friendsduel.protocol.CancelVote;
import de.friendsduel.protocol.CastVotes;
import de.friendsduel.protocol.ChangeGame;
import de.friendsduel.protocol.ChangePassword;
import de.friendsduel.protocol.ChangeTeam;
import de.friendsduel.protocol.ClientMessage;
import de.friendsduel.protocol.ClockSynced;
import de.friendsduel.protocol.CloseOwnRoom;
import de.friendsduel.protocol.CloseRoom;
import de.friendsduel.protocol.CloseRoomOfAccount;
import de.friendsduel.protocol.CloseVote;
import de.friendsduel.protocol.CorrectScore;
import de.friendsduel.protocol.DeleteAccount;
import de.friendsduel.protocol.DeleteOwnAccount;
import de.friendsduel.protocol.EnterRoomOfAccount;
import de.friendsduel.protocol.FindRoom;
import de.friendsduel.protocol.HandOverAdmin;
import de.friendsduel.protocol.JoinRoom;
import de.friendsduel.protocol.LeaveRoom;
import de.friendsduel.protocol.MovePlayer;
import de.friendsduel.protocol.MovePlaylistEntry;
import de.friendsduel.protocol.NoticeFromSiteAdmin;
import de.friendsduel.protocol.OpenContentEntry;
import de.friendsduel.protocol.OpenQuickGame;
import de.friendsduel.protocol.OpenRoom;
import de.friendsduel.protocol.OpenRoomWithoutPlaying;
import de.friendsduel.protocol.PauseMatch;
import de.friendsduel.protocol.PauseRoom;
import de.friendsduel.protocol.RateGame;
import de.friendsduel.protocol.Register;
import de.friendsduel.protocol.Rejected;
import de.friendsduel.protocol.RemoveAiKey;
import de.friendsduel.protocol.RemoveLanguageModel;
import de.friendsduel.protocol.RemovePlayer;
import de.friendsduel.protocol.RemovePlayerFrom;
import de.friendsduel.protocol.RemovePlaylistEntry;
import de.friendsduel.protocol.RemoveTmdbApiKey;
import de.friendsduel.protocol.RemovedFromRoom;
import de.friendsduel.protocol.ReportReceived;
import de.friendsduel.protocol.ResetPassword;
import de.friendsduel.protocol.ResumeAccount;
import de.friendsduel.protocol.ResumeMatch;
import de.friendsduel.protocol.ResumeRoom;
import de.friendsduel.protocol.ResumeSiteAdmin;
import de.friendsduel.protocol.ReturnToLobby;
import de.friendsduel.protocol.ReturnToSeat;
import de.friendsduel.protocol.RoomClosed;
import de.friendsduel.protocol.RoomDeleted;
import de.friendsduel.protocol.RoomFound;
import de.friendsduel.protocol.RoomLeft;
import de.friendsduel.protocol.SaveAiKey;
import de.friendsduel.protocol.SaveContentEntry;
import de.friendsduel.protocol.SaveLanguageModel;
import de.friendsduel.protocol.SaveProfile;
import de.friendsduel.protocol.SaveTmdbApiKey;
import de.friendsduel.protocol.SearchContent;
import de.friendsduel.protocol.SeatGranted;
import de.friendsduel.protocol.SeatMovedAway;
import de.friendsduel.protocol.SendAnnouncement;
import de.friendsduel.protocol.SendReport;
import de.friendsduel.protocol.ServerMessage;
import de.friendsduel.protocol.SetEveningOrder;
import de.friendsduel.protocol.SetEveningPreview;
import de.friendsduel.protocol.SetGameChoice;
import de.friendsduel.protocol.SetMaxPlayers;
import de.friendsduel.protocol.SetMultiplier;
import de.friendsduel.protocol.SetPlaylistEntrySettings;
import de.friendsduel.protocol.SetRatingSettings;
import de.friendsduel.protocol.SetRoomLook;
import de.friendsduel.protocol.SetShowAdvance;
import de.friendsduel.protocol.SetSuperAdmin;
import de.friendsduel.protocol.SettleReport;
import de.friendsduel.protocol.ShowAccounts;
import de.friendsduel.protocol.ShowAdminLog;
import de.friendsduel.protocol.ShowAiProviders;
import de.friendsduel.protocol.ShowContentCatalogs;
import de.friendsduel.protocol.ShowGameCatalog;
import de.friendsduel.protocol.ShowLeaderboard;
import de.friendsduel.protocol.ShowProfile;
import de.friendsduel.protocol.ShowReports;
import de.friendsduel.protocol.ShowRoomsOfAccount;
import de.friendsduel.protocol.ShowServerStatus;
import de.friendsduel.protocol.ShowSiteSettings;
import de.friendsduel.protocol.ShowUsageStatistics;
import de.friendsduel.protocol.SignIn;
import de.friendsduel.protocol.SignInAsSiteAdmin;
import de.friendsduel.protocol.SignInAsSuperAdmin;
import de.friendsduel.protocol.SignOut;
import de.friendsduel.protocol.SignOutAsSiteAdmin;
import de.friendsduel.protocol.SignedIn;
import de.friendsduel.protocol.SignedOut;
import de.friendsduel.protocol.SiteGameView;
import de.friendsduel.protocol.SiteSettingsView;
import de.friendsduel.protocol.SkipRound;
import de.friendsduel.protocol.StartMatch;
import de.friendsduel.protocol.StartNextRound;
import de.friendsduel.protocol.StartPlaying;
import de.friendsduel.protocol.StopPlaying;
import de.friendsduel.protocol.SwitchContentEntry;
import de.friendsduel.protocol.SwitchGame;
import de.friendsduel.protocol.SwitchMaintenance;
import de.friendsduel.protocol.SwitchMusicQuiz;
import de.friendsduel.protocol.SwitchTestRound;
import de.friendsduel.protocol.SwitchThinkingBots;
import de.friendsduel.protocol.SyncClock;
import de.friendsduel.protocol.UseAiProvider;
import de.friendsduel.protocol.WatchRoom;
import de.friendsduel.protocol.Wave;
import de.friendsduel.room.Avatar;
import de.friendsduel.room.BotLevel;
import de.friendsduel.room.BotTurn;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Room;
import de.friendsduel.room.RoomChange;
import de.friendsduel.room.RoomRegistry;
import de.friendsduel.room.ShowAdvance;
import de.friendsduel.round.BotMinds;
import de.friendsduel.round.BotThoughtArrived;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypes;
import de.friendsduel.round.ShowPace;
import de.friendsduel.round.SoloPlay;
import de.friendsduel.round.posterround.tmdb.TmdbClient;
import de.friendsduel.siteadmin.AdminLog;
import de.friendsduel.siteadmin.LanguageModel;
import de.friendsduel.siteadmin.SiteAdmin;
import de.friendsduel.siteadmin.SiteAdminSignIn;
import de.friendsduel.siteadmin.SiteSettings;
import de.friendsduel.siteadmin.SiteSettingsChanged;
import de.friendsduel.stats.Evenings;
import de.friendsduel.stats.GameScore;
import de.friendsduel.stats.Ratings;
import de.friendsduel.stats.Usage;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
import java.util.Collection;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;
import java.util.function.BiFunction;
import java.util.function.Consumer;
import java.util.function.Function;
import java.util.function.UnaryOperator;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.module.SimpleModule;

@Component
class RoomSocketHandler extends TextWebSocketHandler {

  private static final Logger LOG = LoggerFactory.getLogger(RoomSocketHandler.class);
  private static final String UNREADABLE = "Diese Nachricht verstehe ich nicht.";
  private static final Duration SAVE_OF_LIGHT_CHANGES = Duration.ofSeconds(2);

  private static final int MAX_ANNOUNCEMENT_LENGTH = 200;

  private final JsonMapper json;
  private final RoomRegistry rooms;
  private final Participants participants;
  private final Clock clock;
  private final RoomTimer timer;
  private final RoundTypes roundTypes;
  private final SiteAdminSignIn siteAdminSignIn;
  private final SiteAdmins siteAdmins;
  private final SiteSettings siteSettings;
  private final TmdbClient tmdb;
  private final DeviceOrigins deviceOrigins;
  private final Accounts accounts;
  private final AccountSessions accountSessions;
  private final Evenings evenings;
  private final BotMinds botMinds;
  private final RoomAiKeySettings aiKeySettings;
  private final AdminLog adminLog;
  private final Usage usage;
  private final Ratings ratings;
  private final ServerStatus serverStatus;
  private final ReportDesk reportDesk;
  private final ContentDesk contentDesk;
  private final RoomCodeAttempts roomCodeAttempts;
  private final ServerLimits limits;
  private final boolean introEnabled;
  private final Duration wayBackFromBreak;
  private final ShowPace pace;
  private final ShowAdvance showAdvance;
  private final Map<String, Object> turns = new ConcurrentHashMap<>();
  private final Set<String> plannedBotTurns = ConcurrentHashMap.newKeySet();

  RoomSocketHandler(
      JsonMapper json,
      RoomRegistry rooms,
      Participants participants,
      Clock clock,
      RoomTimer timer,
      RoundTypes roundTypes,
      SiteAdminSignIn siteAdminSignIn,
      SiteAdmins siteAdmins,
      SiteSettings siteSettings,
      TmdbClient tmdb,
      DeviceOrigins deviceOrigins,
      Accounts accounts,
      AccountSessions accountSessions,
      Evenings evenings,
      BotMinds botMinds,
      RoomAiKeySettings aiKeySettings,
      AdminLog adminLog,
      Usage usage,
      Ratings ratings,
      ServerStatus serverStatus,
      ReportDesk reportDesk,
      ContentDesk contentDesk,
      RoomCodeAttempts roomCodeAttempts,
      ServerLimits limits,
      @Value("${friendsduel.intro.enabled:true}") boolean introEnabled,
      @Value("${friendsduel.break.way-back:3s}") Duration wayBackFromBreak,
      ShowPace pace,
      @Value("${friendsduel.show.advance:MANUAL}") ShowAdvance showAdvance) {
    this.json =
        json.rebuild()
            .addModule(new SimpleModule().addDeserializer(String.class, new TextThatCanBeSaved()))
            .build();
    this.rooms = rooms;
    this.participants = participants;
    this.clock = clock;
    this.timer = timer;
    this.roundTypes = roundTypes;
    this.siteAdminSignIn = siteAdminSignIn;
    this.siteAdmins = siteAdmins;
    this.siteSettings = siteSettings;
    this.tmdb = tmdb;
    this.deviceOrigins = deviceOrigins;
    this.accounts = accounts;
    this.accountSessions = accountSessions;
    this.evenings = evenings;
    this.botMinds = botMinds;
    this.aiKeySettings = aiKeySettings;
    this.adminLog = adminLog;
    this.usage = usage;
    this.ratings = ratings;
    this.serverStatus = serverStatus;
    this.reportDesk = reportDesk;
    this.contentDesk = contentDesk;
    this.roomCodeAttempts = roomCodeAttempts;
    this.limits = limits;
    this.introEnabled = introEnabled;
    this.wayBackFromBreak = wayBackFromBreak;
    this.pace = pace;
    this.showAdvance = showAdvance;
  }

  @EventListener(ApplicationReadyEvent.class)
  void scheduleDeadlinesOfRestoredRooms() {
    for (Room room : rooms.all()) {
      if (room.isAbandonedAt(clock.instant())) {
        inTurnOf(room.code(), () -> deleteIfAbandoned(room.code()));
      } else {
        scheduleAdminHandoverIfPending(room);
        scheduleDeletionIfAbandoned(room);
      }
    }
  }

  // A reply of the language model changes no room, but the move of a thinking bot that waited for
  // it: every bot of a running round is asked for its move again.
  @EventListener(BotThoughtArrived.class)
  void askBotsAgainAfterAThought() {
    rooms
        .all()
        .forEach(room ->
            inTurnOfRoomIfStillThere(room.code(), () -> scheduleBotTurns(rooms.find(room.code()))));
  }

  @EventListener(SiteSettingsChanged.class)
  void showEveryRoomWithTheChangedSettings() {
    rooms
        .all()
        .forEach(room ->
            inTurnOfRoomIfStillThere(
                room.code(), () -> participants.showToEveryoneIn(rooms.find(room.code()))));
  }

  @Override
  public void afterConnectionEstablished(WebSocketSession session) throws Exception {
    if (!limits.admit(session, deviceOrigins.of(session))) {
      session.close(CloseStatus.POLICY_VIOLATION);
    }
  }

  // Closing a connection that floods the server also gives back the seat, to which the browser
  // returns by itself.
  @Override
  protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
    if (!limits.allowsMessageOf(session)) {
      session.close(CloseStatus.POLICY_VIOLATION);
      return;
    }
    try {
      handle(session, readable(message));
    } catch (RejectionException rejection) {
      participants.reply(session, new Rejected(rejection.getMessage()));
    } catch (RuntimeException unexpected) {
      // Closing the connection would only make the device send the same again once it is back.
      LOG.warn(
          "A message could not be handled: {} at {}",
          unexpected,
          Arrays.stream(unexpected.getStackTrace()).findFirst().orElse(null));
      LOG.debug("The whole failure", unexpected);
      participants.reply(
          session, new Rejected("Das hat leider nicht geklappt. Versuch es noch einmal."));
    }
  }

  private ClientMessage readable(TextMessage message) {
    try {
      ClientMessage read = json.readValue(message.getPayload(), ClientMessage.class);
      if (read == null) {
        throw new RejectionException(UNREADABLE);
      }
      return read;
    } catch (JacksonException unreadable) {
      throw new RejectionException(
          isAboutTheAvatar(unreadable) ? "Diese Figur gibt es so nicht." : UNREADABLE);
    }
  }

  private static boolean isAboutTheAvatar(JacksonException unreadable) {
    return unreadable.getPath().stream()
        .anyMatch(reference -> "avatar".equals(reference.getPropertyName()));
  }

  @Override
  public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
    limits.release(session);
    try {
      participants
          .seatIfAny(session)
          .ifPresent(seat ->
              inTurnOfRoomIfStillThere(seat.roomCode(), () -> leaveSeatBehind(session, seat)));
    } finally {
      participants.vacateSeatStillHeldBy(session);
      Optional<String> watched = participants.stopWatching(session);
      siteAdmins.dismiss(session);
      reportDesk.forget(session);
      accountSessions.forget(session);
      participants.discardWriterOf(session);
      watched.ifPresent(code ->
          inTurnOfRoomIfStillThere(code, () -> participants.showToEveryoneIn(rooms.find(code))));
    }
  }

  private void handle(WebSocketSession session, ClientMessage message) {
    switch (message) {
      case OpenRoom openRoom -> {
        participants.requireInNoRoom(session);
        requireNoMaintenance();
        var nickname = new Nickname(openRoom.nickname());
        Optional<Account> account = accountSessions.signedInAccount(session);
        requireOneMoreRoomFor(session);
        Room room =
            rooms.open(nickname, openRoom.team(), openRoom.avatar(), idOf(account), showAdvance);
        inTurnOf(
            room.code(),
            () -> {
              takeSeat(session, room, nickname);
              account.ifPresent(signedIn -> saveFigureOfSeat(session, signedIn, openRoom.avatar()));
            });
      }
      case ShowGameCatalog showGameCatalog ->
          participants.reply(session, RoomProjection.gameCatalogOf(roundTypes));
      case OpenQuickGame openQuickGame -> openQuickGame(session, openQuickGame);
      case ChangeGame changeGame -> {
        RoundType<?, ?> game = requireOnOffer(session, changeGame.game());
        changeRoomOf(session, (room, requester) -> withGameChanged(room, requester, game));
      }
      case OpenRoomWithoutPlaying opening -> openRoomWithoutPlaying(session, opening.game());
      case StopPlaying stopPlaying ->
          inTurnOf(participants.seatOf(session).roomCode(), () -> stopPlaying(session));
      case StartPlaying startPlaying -> {
        Optional<Account> account = accountSessions.signedInAccount(session);
        inTurnOf(
            participants.seatOf(session).roomCode(),
            () -> startPlaying(session, startPlaying, account));
      }
      case FindRoom findRoom -> {
        Room found = roomWithCodeTriedBy(session, findRoom.code());
        participants.reply(session, new RoomFound(found.code(), found.look()));
      }
      case JoinRoom joinRoom -> {
        participants.requireInNoRoom(session);
        String code = roomWithCodeTriedBy(session, joinRoom.code()).code();
        Optional<Account> account = accountSessions.signedInAccount(session);
        inTurnOf(code, () -> takeOrMoveSeat(session, code, joinRoom, account));
      }
      case ReturnToSeat returnToSeat -> {
        participants.requireInNoRoom(session);
        String sessionKey = returnToSeat.sessionKey();
        Optional<String> roomCode = participants.seatHeldWith(sessionKey).map(Seat::roomCode);
        if (roomCode.isEmpty()) {
          tellWhyThereIsNoSeat(session, sessionKey);
        } else if (returnToSeat.isForAnotherRoomThan(roomCode.get())) {
          throw new RejectionException("Dein Platz ist in einem anderen Raum.");
        } else if (!rooms.contains(roomCode.get())) {
          // The saved room could not be read at the restart; the browser keeps its key meanwhile.
          throw new RejectionException("Dieser Raum ist gerade nicht verfügbar.");
        } else {
          inTurnOf(roomCode.get(), () -> resumeSeat(session, sessionKey));
        }
      }
      case WatchRoom watchRoom -> {
        participants.requireInNoRoom(session);
        String code = roomWithCodeTriedBy(session, watchRoom.code()).code();
        inTurnOf(
            code,
            () -> {
              Room room = rooms.find(code);
              participants.watch(session, room);
              participants.showToEveryoneIn(room);
            });
      }
      case ChangeTeam changeTeam ->
          changeRoomOf(
              session,
              (room, requester) -> room.withOwnTeamChangedBy(requester, changeTeam.team()));
      case LeaveRoom leaveRoom ->
          inTurnOf(participants.seatOf(session).roomCode(), () -> leaveRoom(session));
      case RemovePlayer removePlayer ->
          inTurnOf(
              participants.seatOf(session).roomCode(),
              () -> removePlayer(session, removePlayer.nickname()));
      case MovePlayer movePlayer ->
          inTurnOf(participants.seatOf(session).roomCode(), () -> movePlayer(session, movePlayer));
      case AddBot addBot -> {
        if (addBot.level().thinks()
            && !roundTypes.thinkingBotsAvailableIn(participants.seatOf(session).roomCode())) {
          throw new RejectionException("Für KI-Bots fehlt in diesem Raum noch ein KI-Schlüssel.");
        }
        changeRoomOf(
            session,
            (room, requester) -> room.withBotAddedBy(requester, addBot.team(), addBot.level()));
      }
      case ShowAiProviders showAiProviders -> {
        String code = roomAdministeredBy(session).code();
        participants.reply(session, aiKeySettings.viewFor(code));
      }
      case SaveAiKey saveAiKey -> {
        String code = roomAdministeredBy(session).code();
        // Asks the provider, which may take a while: outside the turn of the room.
        RoomAiKeySettings.CheckedKey checked = aiKeySettings.checked(code, saveAiKey);
        changeAiKeys(session, room -> aiKeySettings.save(room, checked));
      }
      case UseAiProvider useAiProvider ->
          changeAiKeys(
              session, room -> aiKeySettings.use(room, requireValue(useAiProvider.provider())));
      case RemoveAiKey removeAiKey ->
          changeAiKeys(
              session, room -> aiKeySettings.remove(room, requireValue(removeAiKey.provider())));
      case HandOverAdmin handOverAdmin ->
          changeRoomOf(
              session,
              (room, requester) ->
                  room.withAdminHandedOverBy(requester, new Nickname(handOverAdmin.nickname())));
      case SetMaxPlayers setMaxPlayers ->
          changeRoomOf(
              session,
              (room, requester) -> room.withMaxPlayersSetBy(requester, setMaxPlayers.maxPlayers()));
      case SetRoomLook setRoomLook ->
          changeRoomOf(
              session, (room, requester) -> room.withLookSetBy(requester, setRoomLook.look()));
      case AddPlaylistEntry addPlaylistEntry -> {
        roundTypes.requireOffered(addPlaylistEntry.roundType());
        changeRoomOf(
            session,
            (room, requester) ->
                room.withPlaylistEntryAddedBy(
                    requester,
                    addPlaylistEntry.roundType(),
                    settingsOf(addPlaylistEntry),
                    addPlaylistEntry.position()));
      }
      case SetEveningOrder setEveningOrder ->
          changeRoomOf(
              session,
              (room, requester) ->
                  room.withEveningOrderSetBy(requester, requireValue(setEveningOrder.order())));
      case SetEveningPreview setEveningPreview ->
          changeRoomOf(
              session,
              (room, requester) ->
                  room.withEveningPreviewSetBy(
                      requester, requireValue(setEveningPreview.preview())));
      case SetShowAdvance setShowAdvance ->
          changeRoomAndTell(
              session,
              (room, requester) ->
                  room.withShowAdvanceSetBy(
                      requester,
                      requireValue(setShowAdvance.advance()),
                      clock.instant(),
                      roundTypes));
      case RemovePlaylistEntry removePlaylistEntry ->
          changeRoomOf(
              session,
              (room, requester) ->
                  room.withPlaylistEntryRemovedBy(requester, removePlaylistEntry.position()));
      case MovePlaylistEntry movePlaylistEntry ->
          changeRoomOf(
              session,
              (room, requester) ->
                  room.withPlaylistEntryMovedBy(
                      requester, movePlaylistEntry.from(), movePlaylistEntry.to()));
      case SetMultiplier setMultiplier ->
          changeRoomOf(
              session,
              (room, requester) ->
                  room.withMultiplierSetBy(
                      requester, setMultiplier.position(), setMultiplier.multiplier()));
      case SetPlaylistEntrySettings setPlaylistEntrySettings ->
          changeRoomOf(
              session,
              (room, requester) ->
                  room.withPlaylistEntrySettingsSetBy(
                      requester,
                      setPlaylistEntrySettings.position(),
                      setPlaylistEntrySettings.settings(),
                      roundTypes));
      case StartMatch startMatch ->
          changeRoomOf(
              session,
              (room, requester) ->
                  room.startsWithAVote()
                      ? room.withVoteOpenedBy(
                          requester,
                          roundTypes.offeredWithDefaultSettings(),
                          clock.instant(),
                          ThreadLocalRandom.current().nextLong())
                      : room.startedBy(
                          requester,
                          clock.instant(),
                          ThreadLocalRandom.current().nextLong(),
                          roundTypes,
                          introEnabled));
      case SetGameChoice setGameChoice ->
          changeRoomOf(
              session,
              (room, requester) ->
                  room.withGameChoiceSetBy(requester, requireValue(setGameChoice.choice())));
      case SetRatingSettings setRatingSettings ->
          changeRoomOf(
              session,
              (room, requester) ->
                  room.withRatingSettingsSetBy(
                      requester, requireValue(setRatingSettings.ratings())));
      case RateGame rateGame ->
          changeRoomOf(
              session,
              (room, requester) ->
                  room.withGameRatedBy(requester, rateGame.stars(), clock.instant(), roundTypes));
      case CastVotes castVotes ->
          changeRoomOf(
              session,
              (room, requester) ->
                  room.withVotesBy(
                      requester, castVotes.games(), castVotes.done(), clock.instant()));
      case CloseVote closeVote ->
          changeRoomOf(
              session, (room, requester) -> room.withVoteClosedBy(requester, clock.instant()));
      case CancelVote cancelVote ->
          changeRoomOf(session, (room, requester) -> room.withVoteCancelledBy(requester));
      case Buzz buzz ->
          changeRoomAndTell(
              session,
              (room, requester) ->
                  room.withRoundActionBy(
                      requester, RoundAction.BUZZ, RoundInput.none(), clock.instant()));
      case ActInRound actInRound ->
          changeRoomAndTell(
              session,
              (room, requester) ->
                  room.withRoundActionBy(
                      requester,
                      actInRound.action(),
                      new RoundInput(
                          actInRound.text(), actInRound.choice(), actInRound.durationMillis()),
                      clock.instant()));
      case Wave wave ->
          changeRoomAndTell(
              session, (room, requester) -> room.withWaveBy(requester, clock.instant()));
      case AcceptAnnouncement acceptAnnouncement ->
          changeRoomOf(
              session,
              (room, requester) ->
                  room.withReadyDeclaredBy(requester, clock.instant(), roundTypes));
      case StartNextRound startNextRound ->
          changeRoomOf(
              session,
              (room, requester) ->
                  room.withNextRoundStartedBy(requester, clock.instant(), roundTypes));
      case ReturnToLobby returnToLobby ->
          changeRoomOf(session, (room, requester) -> room.withNewEveningPreparedBy(requester));
      case PauseMatch pauseMatch ->
          changeRoomOf(session, (room, requester) -> room.pausedBy(requester, clock.instant()));
      case ResumeMatch resumeMatch ->
          changeRoomAndTell(
              session,
              (room, requester) ->
                  room.resumedBy(requester, clock.instant(), roundTypes, wayBackFromBreak));
      case SkipRound skipRound ->
          changeRoomOf(
              session, (room, requester) -> room.withRoundSkippedBy(requester, clock.instant()));
      case CorrectScore correctScore ->
          changeRoomAndTell(
              session,
              (room, requester) ->
                  room.withScoreCorrectedBy(requester, correctScore.team(), correctScore.amount()));
      case SignInAsSiteAdmin signInAsSiteAdmin -> {
        siteAdminSignIn.signIn(deviceOrigins.of(session), signInAsSiteAdmin.secret());
        siteAdmins.signIn(session, SiteAdmin.WITH_SECRET);
        adminLog.add(SiteAdmin.WITH_SECRET, "Angemeldet");
      }
      case SignInAsSuperAdmin signInAsSuperAdmin -> {
        siteAdminSignIn.requireSetUp();
        Account account =
            accounts.signIn(
                deviceOrigins.of(session),
                signInAsSuperAdmin.username(),
                signInAsSuperAdmin.password());
        if (!account.superAdmin()) {
          throw new RejectionException("Dieses Konto ist kein Super-Admin.");
        }
        SiteAdmin admin = SiteAdmin.of(account);
        siteAdmins.signIn(session, admin);
        adminLog.add(admin, "Angemeldet");
      }
      case ResumeSiteAdmin resumeSiteAdmin -> siteAdmins.resume(session, resumeSiteAdmin.key());
      case SignOutAsSiteAdmin signOutAsSiteAdmin -> siteAdmins.signOut(session);
      case CloseRoom closeRoom -> {
        SiteAdmin admin = siteAdmins.require(session);
        String code = rooms.find(closeRoom.code()).code();
        inTurnOfRoomIfStillThere(
            code,
            () -> {
              delete(code, new RoomClosed());
              adminLog.add(admin, "Raum %s geschlossen".formatted(code));
            });
      }
      case AppointRoomAdmin appoint -> {
        var successor = new Nickname(appoint.nickname());
        helpRoom(
            session,
            appoint.code(),
            room -> RoomChange.withoutEffects(room.withAdminAppointed(successor)),
            "%s zum Raum-Admin gemacht".formatted(successor.value()));
      }
      case RemovePlayerFrom removePlayerFrom -> removePlayerFrom(session, removePlayerFrom);
      case PauseRoom pauseRoom ->
          helpRoom(
              session,
              pauseRoom.code(),
              room -> RoomChange.withoutEffects(room.pausedAt(clock.instant())),
              "das Spiel angehalten");
      case ResumeRoom resumeRoom ->
          helpRoom(
              session,
              resumeRoom.code(),
              room -> room.withBreakEndedBySiteAdmin(clock.instant(), roundTypes, wayBackFromBreak),
              "das Spiel fortgesetzt");
      case ShowServerStatus showServerStatus -> {
        siteAdmins.require(session);
        participants.reply(session, serverStatus.view());
      }
      case SendAnnouncement sendAnnouncement -> announce(session, sendAnnouncement.text());
      case SwitchMaintenance switchMaintenance -> {
        SiteAdmin admin = siteAdmins.require(session);
        siteSettings.switchMaintenance(switchMaintenance.enabled());
        adminLog.add(admin, "Wartungsmodus " + onOrOff(switchMaintenance.enabled()));
        replyWithSiteSettings(session);
      }
      case SwitchGame switchGame -> {
        SiteAdmin admin = siteAdmins.require(session);
        RoundType<?, ?> game = roundTypes.roundType(switchGame.game());
        siteSettings.switchGame(game.id(), switchGame.enabled());
        adminLog.add(admin, "Spiel „%s“ %s".formatted(game.name(), onOrOff(switchGame.enabled())));
        replyWithSiteSettings(session);
      }
      case ShowAdminLog showAdminLog -> {
        siteAdmins.require(session);
        participants.reply(
            session,
            new AdminLogView(
                adminLog.newest().stream()
                    .map(entry ->
                        new AdminLogEntryView(
                            entry.at().toEpochMilli(), entry.actor(), entry.text()))
                    .toList()));
      }
      case BeginReport beginReport ->
          participants.reply(session, reportDesk.begin(session, participants.seatOf(session)));
      case SendReport sendReport -> {
        reportDesk.receive(session, participants.seatOf(session), sendReport);
        participants.reply(session, new ReportReceived());
      }
      case ShowReports showReports -> {
        siteAdmins.require(session);
        participants.reply(session, reportDesk.view());
      }
      case SettleReport settleReport -> {
        SiteAdmin admin = siteAdmins.require(session);
        reportDesk.settle(settleReport.id(), settleReport.done(), admin);
        adminLog.add(
            admin,
            "Meldung %d %s"
                .formatted(
                    settleReport.id(), settleReport.done() ? "erledigt" : "wieder geöffnet"));
        participants.reply(session, reportDesk.view());
      }
      case ShowUsageStatistics showUsageStatistics -> {
        siteAdmins.require(session);
        participants.reply(
            session,
            StatsProjection.usageViewOf(
                usage.ofTheLastDays(showUsageStatistics.days()), roundTypes));
      }
      case ShowContentCatalogs showContentCatalogs -> {
        siteAdmins.require(session);
        participants.reply(session, contentDesk.catalogs());
      }
      case SearchContent searchContent -> {
        siteAdmins.require(session);
        participants.reply(session, contentDesk.search(searchContent));
      }
      case OpenContentEntry openContentEntry -> {
        siteAdmins.require(session);
        participants.reply(
            session, contentDesk.open(openContentEntry.game(), openContentEntry.entry()));
      }
      case SwitchContentEntry switchContentEntry -> {
        SiteAdmin admin = siteAdmins.require(session);
        participants.reply(session, contentDesk.switchEntry(admin, switchContentEntry));
      }
      case SaveContentEntry saveContentEntry -> {
        SiteAdmin admin = siteAdmins.require(session);
        participants.reply(session, contentDesk.save(admin, saveContentEntry));
      }
      case SetSuperAdmin setSuperAdmin -> {
        SiteAdmin admin = siteAdmins.require(session);
        requireNotOwnAccount(admin, setSuperAdmin.username());
        Account changed =
            accounts.setSuperAdmin(setSuperAdmin.username(), setSuperAdmin.superAdmin());
        if (!changed.superAdmin()) {
          siteAdmins.endAccessOf(changed.id());
        }
        adminLog.add(
            admin,
            (changed.superAdmin() ? "%s zum Super-Admin gemacht" : "%s ist kein Super-Admin mehr")
                .formatted(changed.username()));
        replyWithAccountOverview(session);
      }
      case BlockAccount blockAccount -> {
        SiteAdmin admin = siteAdmins.require(session);
        requireNotOwnAccount(admin, blockAccount.username());
        Account changed = accounts.block(blockAccount.username(), blockAccount.blocked());
        if (changed.blocked()) {
          tellSignedOut(signedOutEverywhere(changed));
        }
        adminLog.add(
            admin,
            "Konto %s %s"
                .formatted(changed.username(), changed.blocked() ? "gesperrt" : "entsperrt"));
        replyWithAccountOverview(session);
      }
      case CloseOwnRoom closeOwnRoom ->
          inTurnOf(participants.seatOf(session).roomCode(), () -> closeOwnRoom(session));
      // Asked for again and again, so it is no rejection if the device was signed out meanwhile.
      case ShowRoomsOfAccount showRooms ->
          accountSessions
              .signedInAccount(session)
              .ifPresent(account -> replyWithRoomsOf(session, account));
      case EnterRoomOfAccount enterRoom -> {
        participants.requireInNoRoom(session);
        Account account = accountSessions.requireSignedIn(session);
        Seat seat = seatOfAccountIn(enterRoom.code(), account);
        inTurnOfRoomIfStillThere(
            seat.roomCode(),
            () -> {
              Seat held = seatOfAccountIn(seat.roomCode(), account);
              Room entered = seatMovedHere(held, room -> room.withPlayerBack(held.nickname()));
              takeSeat(session, entered, held.nickname());
            });
      }
      case CloseRoomOfAccount closeRoom -> {
        Account account = accountSessions.requireSignedIn(session);
        String code = seatOfAccountIn(closeRoom.code(), account).roomCode();
        inTurnOfRoomIfStillThere(code, () -> closeRoomOf(account, code));
        replyWithRoomsOf(session, account);
      }
      case Register register -> {
        limits.requireOneMoreRegistration(deviceOrigins.of(session));
        signIn(session, accounts.register(register.username(), register.password()));
      }
      case SignIn signInWithPassword ->
          signIn(
              session,
              accounts.signIn(
                  deviceOrigins.of(session),
                  signInWithPassword.username(),
                  signInWithPassword.password()));
      case ResumeAccount resumeAccount ->
          accountSessions
              .resume(session, resumeAccount.signInKey())
              .ifPresentOrElse(
                  account -> participants.reply(session, signedIn(null, account)),
                  () -> participants.reply(session, new SignedOut()));
      case SignOut signOut -> {
        accountSessions
            .signedInAccount(session)
            .ifPresent(signedOut -> endAccountOfSeatHeldBy(session, signedOut.id()));
        tellSignedOut(accountSessions.signOut(session));
        participants.reply(session, new SignedOut());
      }
      case SaveProfile saveProfile ->
          replyWithProfileOf(
              session,
              accounts.saveProfile(
                  accountSessions.requireSignedIn(session),
                  saveProfile.nickname(),
                  saveProfile.avatar()));
      case ChangePassword changePassword -> {
        Account account = accountSessions.requireSignedIn(session);
        Account changed =
            accounts.changePassword(
                account, changePassword.currentPassword(), changePassword.newPassword());
        tellSignedOut(accountSessions.signOutEverywhereElse(session, account.id()));
        siteAdmins.endAccessOf(account.id());
        replyWithProfileOf(session, changed);
      }
      case DeleteOwnAccount deleteOwnAccount -> {
        Account account = accountSessions.requireSignedIn(session);
        accounts.requirePassword(account, deleteOwnAccount.password());
        deleteAccount(account);
      }
      case ShowProfile showProfile ->
          replyWithProfileOf(session, accountSessions.requireSignedIn(session));
      case ShowAccounts showAccounts -> {
        siteAdmins.require(session);
        replyWithAccountOverview(session);
      }
      case ResetPassword resetPassword -> {
        SiteAdmin admin = siteAdmins.require(session);
        Account reset =
            accounts.resetPassword(resetPassword.username(), resetPassword.newPassword());
        tellSignedOut(accountSessions.signOutEverywhere(reset.id()));
        adminLog.add(admin, "Passwort von %s zurückgesetzt".formatted(reset.username()));
        replyWithAccountOverview(session);
        siteAdmins.endAccessOf(reset.id());
      }
      case DeleteAccount deleteAccount -> {
        SiteAdmin admin = siteAdmins.require(session);
        requireNotOwnAccount(admin, deleteAccount.username());
        Account deleted = accounts.withUsername(deleteAccount.username());
        deleteAccount(deleted);
        adminLog.add(admin, "Konto %s gelöscht".formatted(deleted.username()));
        replyWithAccountOverview(session);
      }
      case ShowSiteSettings showSiteSettings -> {
        siteAdmins.require(session);
        replyWithSiteSettings(session);
      }
      case SaveTmdbApiKey saveTmdbApiKey -> {
        SiteAdmin admin = siteAdmins.require(session);
        saveCheckedTmdbApiKey(saveTmdbApiKey.apiKey());
        adminLog.add(admin, "TMDB-Schlüssel gespeichert");
        replyWithSiteSettings(session);
      }
      case RemoveTmdbApiKey removeTmdbApiKey -> {
        SiteAdmin admin = siteAdmins.require(session);
        siteSettings.removeTmdbApiKey();
        adminLog.add(admin, "TMDB-Schlüssel entfernt");
        replyWithSiteSettings(session);
      }
      case SyncClock syncClock ->
          participants.reply(
              session, new ClockSynced(syncClock.deviceTime(), clock.instant().toEpochMilli()));
      case SwitchTestRound switchTestRound -> {
        SiteAdmin admin = siteAdmins.require(session);
        siteSettings.switchTestRound(switchTestRound.enabled());
        adminLog.add(admin, "Testrunde " + onOrOff(switchTestRound.enabled()));
        replyWithSiteSettings(session);
      }
      case SaveLanguageModel saveLanguageModel -> {
        SiteAdmin admin = siteAdmins.require(session);
        try {
          siteSettings.saveLanguageModel(
              saveLanguageModel.url(), saveLanguageModel.model(), saveLanguageModel.apiKey());
        } catch (IllegalArgumentException incomplete) {
          throw new RejectionException(
              "Bitte gib eine Adresse mit http:// oder https:// und ein Modell an.");
        }
        adminLog.add(admin, "Sprachmodell gespeichert");
        replyWithSiteSettings(session);
      }
      case RemoveLanguageModel removeLanguageModel -> {
        SiteAdmin admin = siteAdmins.require(session);
        siteSettings.removeLanguageModel();
        adminLog.add(admin, "Sprachmodell entfernt");
        replyWithSiteSettings(session);
      }
      case SwitchThinkingBots switchThinkingBots -> {
        SiteAdmin admin = siteAdmins.require(session);
        siteSettings.switchThinkingBots(switchThinkingBots.enabled());
        adminLog.add(admin, "KI-Bots " + onOrOff(switchThinkingBots.enabled()));
        replyWithSiteSettings(session);
      }
      case SwitchMusicQuiz switchMusicQuiz -> {
        SiteAdmin admin = siteAdmins.require(session);
        siteSettings.switchMusicQuiz(switchMusicQuiz.enabled());
        adminLog.add(admin, "Musikquiz " + onOrOff(switchMusicQuiz.enabled()));
        replyWithSiteSettings(session);
      }
      case ShowLeaderboard showLeaderboard -> {
        accountSessions.requireSignedIn(session);
        participants.reply(session, StatsProjection.leaderboardViewOf(evenings.leaderboard()));
      }
    }
  }

  private void requireOneMoreRoomFor(WebSocketSession session) {
    limits.requireOneMoreRoom(deviceOrigins.of(session), rooms.count());
  }

  private Room roomWithCodeTriedBy(WebSocketSession session, @Nullable String code) {
    String origin = deviceOrigins.of(session);
    roomCodeAttempts.requireNoWait(origin);
    if (code != null && !code.isBlank() && !rooms.contains(code.toUpperCase(Locale.ROOT))) {
      roomCodeAttempts.wrong(origin, code);
    }
    return rooms.find(code);
  }

  private Room roomAdministeredBy(WebSocketSession session) {
    Seat seat = participants.seatOf(session);
    Room room = rooms.find(seat.roomCode());
    room.requireAdmin(seat.nickname());
    return room;
  }

  // Everyone sees whether thinking bots are on offer now; what is saved only the admin sees.
  private void changeAiKeys(WebSocketSession session, Consumer<String> change) {
    inTurnOf(
        participants.seatOf(session).roomCode(),
        () -> {
          Room room = roomAdministeredBy(session);
          change.accept(room.code());
          participants.reply(session, aiKeySettings.viewFor(room.code()));
          participants.showToEveryoneIn(room);
        });
  }

  private void openQuickGame(WebSocketSession session, OpenQuickGame request) {
    participants.requireInNoRoom(session);
    requireNoMaintenance();
    var nickname = new Nickname(request.nickname());
    RoundType<?, ?> game = requireOnOffer(session, request.game());
    int bots = request.bots() == null ? 0 : requireNumberOfBots(request.bots());
    if (bots > 0 && roundTypes.soloPlayOf(game) == SoloPlay.IMPOSSIBLE) {
      throw new RejectionException("Bots können dieses Spiel noch nicht spielen.");
    }
    Optional<Account> account = accountSessions.signedInAccount(session);
    requireOneMoreRoomFor(session);
    Room opened =
        rooms.open(
            nickname,
            request.team(),
            request.avatar(),
            idOf(account),
            showAdvance,
            room -> withGameAndBots(room, nickname, game, bots));
    inTurnOf(
        opened.code(),
        () -> {
          takeSeat(session, bots == 0 ? opened : startedAtOnce(opened, nickname), nickname);
          account.ifPresent(signedIn -> saveFigureOfSeat(session, signedIn, request.avatar()));
        });
  }

  private void openRoomWithoutPlaying(WebSocketSession session, @Nullable String game) {
    participants.requireInNoRoom(session);
    requireNoMaintenance();
    Optional<RoundType<?, ?>> chosen =
        Optional.ofNullable(game).map(id -> requireOnOffer(session, id));
    requireOneMoreRoomFor(session);
    Room opened =
        rooms.openForDirector(
            idOf(accountSessions.signedInAccount(session)),
            showAdvance,
            room ->
                chosen.map(each -> withGameAndBots(room, directorOf(room), each, 0)).orElse(room));
    inTurnOf(opened.code(), () -> takeSeat(session, opened, directorOf(opened)));
  }

  private static Nickname directorOf(Room opened) {
    return opened.directors().getFirst().nickname();
  }

  private void stopPlaying(WebSocketSession session) {
    Seat seat = participants.seatOf(session);
    Nickname director = rooms.find(seat.roomCode()).freeDirectorName();
    Room room =
        rooms.change(
            seat.roomCode(), found -> found.withPlayingStoppedBy(seat.nickname(), director));
    participants.renameSeat(seat, director);
    participants.showToEveryoneIn(room);
  }

  private void startPlaying(
      WebSocketSession session, StartPlaying request, Optional<Account> account) {
    Seat seat = participants.seatOf(session);
    var nickname = new Nickname(request.nickname());
    Room room =
        rooms.change(
            seat.roomCode(),
            found ->
                found.withPlayingStartedBy(
                    seat.nickname(), nickname, request.team(), request.avatar(), idOf(account)));
    participants.renameSeat(seat, nickname);
    participants.showToEveryoneIn(room);
    account.ifPresent(signedIn -> saveFigureOfSeat(session, signedIn, request.avatar()));
  }

  // A game switched off since the visitor saw the library: they get the current one.
  private RoundType<?, ?> requireOnOffer(WebSocketSession session, String game) {
    return roundTypes.available().stream()
        .filter(roundType -> roundType.id().equals(game) && roundTypes.isOffered(roundType))
        .findFirst()
        .orElseThrow(() -> {
          participants.reply(session, RoomProjection.gameCatalogOf(roundTypes));
          return new RejectionException("Dieses Spiel ist gerade nicht verfügbar.");
        });
  }

  private static int requireNumberOfBots(int bots) {
    if (bots < 1 || bots >= Room.MAX_PLAYERS) {
      throw new RejectionException(
          "Es können 1 bis %d Bots mitspielen.".formatted(Room.MAX_PLAYERS - 1));
    }
    return bots;
  }

  private Room withGameAndBots(Room room, Nickname admin, RoundType<?, ?> game, int bots) {
    Map<String, Object> settings =
        bots == 0 ? roundTypes.defaultSettingsOf(game) : roundTypes.settingsAgainstBotsOf(game);
    Room prepared = room.withPlaylistEntryAddedBy(admin, game.id(), settings);
    for (int bot = 0; bot < bots; bot++) {
      prepared = prepared.withBotAddedBy(admin, null, roundTypes.botLevelFor(game));
    }
    return prepared;
  }

  // In the lobby friends may still come; a game that starts at once has to suit who is there.
  private Room withGameChanged(Room room, Nickname admin, RoundType<?, ?> game) {
    boolean aloneWithBots = room.match() != null && room.hasOnePersonAmongBots();
    if (aloneWithBots
        && roundTypes.soloPlayOf(game) == SoloPlay.IMPOSSIBLE
        && !(game.thinkingBotsCanPlay() && room.hasThinkingBots())) {
      throw new RejectionException("Bots können dieses Spiel noch nicht spielen.");
    }
    BotLevel fitting = roundTypes.botLevelFor(game);
    Room prepared =
        aloneWithBots && fitting.thinks() && !room.hasThinkingBots()
            ? room.withBotsAtLevel(fitting)
            : room;
    return prepared.withGameChangedBy(
        admin,
        game.id(),
        aloneWithBots ? roundTypes.settingsAgainstBotsOf(game) : roundTypes.defaultSettingsOf(game),
        clock.instant(),
        ThreadLocalRandom.current().nextLong(),
        roundTypes);
  }

  // Alone against bots there is nobody to greet or to wait for, and the library has explained the
  // game already: straight into its round. A room whose game cannot start is gone again.
  private Room startedAtOnce(Room opened, Nickname admin) {
    try {
      return changeKeepingTime(
              opened.code(),
              room ->
                  RoomChange.withoutEffects(
                      room.startedBy(
                              admin,
                              clock.instant(),
                              ThreadLocalRandom.current().nextLong(),
                              roundTypes)
                          .withNextRoundStartedBy(admin, clock.instant(), roundTypes)))
          .room();
    } catch (RejectionException cannotStart) {
      delete(opened.code(), new RoomClosed());
      throw cannotStart;
    }
  }

  // Signed out first, so that the devices signed in so far take no seat of the account meanwhile. A
  // device signing in anew before the deletion is harmless: evenings store unknown accounts as
  // empty.
  private void deleteAccount(Account account) {
    Set<WebSocketSession> signedOut = signedOutEverywhere(account);
    accounts.delete(account);
    tellSignedOut(signedOut);
  }

  // In rooms the player keeps the seat as a guest.
  private Set<WebSocketSession> signedOutEverywhere(Account account) {
    Set<WebSocketSession> signedOut = accountSessions.signOutEverywhere(account.id());
    siteAdmins.endAccessOf(account.id());
    rooms
        .all()
        .forEach(room ->
            inTurnOfRoomIfStillThere(room.code(), () -> endAccountIn(room.code(), account.id())));
    return signedOut;
  }

  private void requireNotOwnAccount(SiteAdmin admin, String username) {
    if (admin.is(accounts.withUsername(username))) {
      throw new RejectionException("Mit deinem eigenen Konto geht das hier nicht.");
    }
  }

  private void requireNoMaintenance() {
    if (siteSettings.maintenance()) {
      throw new RejectionException(
          "Der Server wird gerade gewartet. Neue Räume gibt es bald wieder.");
    }
  }

  private static String onOrOff(boolean enabled) {
    return enabled ? "eingeschaltet" : "ausgeschaltet";
  }

  /** Changes a room for the site admin; its players read what was done. */
  private void helpRoom(
      WebSocketSession session, String code, Function<Room, RoomChange> help, String whatWasDone) {
    SiteAdmin admin = siteAdmins.require(session);
    String roomCode = rooms.find(code).code();
    inTurnOfRoomIfStillThere(
        roomCode,
        () -> {
          RoomChange change = changeKeepingTime(roomCode, help);
          showAndTell(change);
          tellWhatTheSiteAdminDid(admin, change.room(), whatWasDone);
        });
  }

  private void removePlayerFrom(WebSocketSession session, RemovePlayerFrom request) {
    SiteAdmin admin = siteAdmins.require(session);
    var removed = new Seat(rooms.find(request.code()).code(), new Nickname(request.nickname()));
    inTurnOfRoomIfStillThere(
        removed.roomCode(),
        () -> {
          RoomChange change =
              changeKeepingTime(
                  removed.roomCode(),
                  room ->
                      room.withPlayerRemovedBySiteAdmin(
                          removed.nickname(), clock.instant(), roundTypes));
          participants
              .surrenderSeatOfRemovedPlayer(removed)
              .ifPresent(connection -> participants.reply(connection, new RemovedFromRoom()));
          scheduleDeletionIfAbandoned(change.room());
          showAndTell(change);
          tellWhatTheSiteAdminDid(
              admin, change.room(), "%s entfernt".formatted(removed.nickname().value()));
        });
  }

  private void tellWhatTheSiteAdminDid(SiteAdmin admin, Room room, String whatWasDone) {
    participants.tellEveryoneIn(
        room, new NoticeFromSiteAdmin("Der Super-Admin hat %s.".formatted(whatWasDone), false));
    adminLog.add(admin, "Raum %s: %s".formatted(room.code(), whatWasDone));
  }

  private void announce(WebSocketSession session, @Nullable String entered) {
    SiteAdmin admin = siteAdmins.require(session);
    String text = entered == null ? "" : entered.strip();
    if (text.isEmpty()) {
      throw new RejectionException("Bitte eine Nachricht eingeben.");
    }
    if (text.length() > MAX_ANNOUNCEMENT_LENGTH) {
      throw new RejectionException(
          "Die Durchsage darf höchstens %d Zeichen lang sein.".formatted(MAX_ANNOUNCEMENT_LENGTH));
    }
    var announcement = new NoticeFromSiteAdmin(text, true);
    Collection<Room> all = rooms.all();
    all.forEach(room ->
        inTurnOfRoomIfStillThere(
            room.code(), () -> participants.tellEveryoneIn(rooms.find(room.code()), announcement)));
    adminLog.add(admin, "Durchsage: " + text);
    participants.reply(session, new AnnouncementSent(all.size()));
  }

  private void endAccountIn(String roomCode, UUID account) {
    rooms
        .find(roomCode)
        .placesOf(account)
        .forEach(place -> rooms.change(roomCode, room -> room.withAccountEndedAt(place, account)));
  }

  private void replyWithAccountOverview(WebSocketSession session) {
    participants.reply(
        session, AccountProjection.overviewOf(accounts.all(), evenings.eveningsPerAccount()));
  }

  private void saveCheckedTmdbApiKey(String entered) {
    String key = entered.strip();
    if (key.isEmpty()) {
      throw new RejectionException("Bitte einen TMDB-Schlüssel eingeben.");
    }
    switch (tmdb.check(key)) {
      case ACCEPTED -> siteSettings.saveTmdbApiKey(key);
      case REJECTED -> throw new RejectionException("TMDB hat diesen Schlüssel nicht angenommen.");
      case UNREACHABLE ->
          throw new RejectionException(
              "TMDB ist gerade nicht erreichbar. Der Schlüssel wurde nicht gespeichert.");
    }
  }

  private void replyWithSiteSettings(WebSocketSession session) {
    Map<String, GameScore> scores = ratings.scoresByGame();
    participants.reply(
        session,
        new SiteSettingsView(
            siteSettings.tmdbApiKey().isPresent(),
            siteSettings.testRoundEnabled(),
            siteSettings.musicQuizEnabled(),
            siteSettings.languageModel().map(LanguageModel::url).orElse(null),
            siteSettings.languageModel().map(LanguageModel::model).orElse(null),
            siteSettings.languageModel().filter(model -> !model.apiKey().isEmpty()).isPresent(),
            siteSettings.thinkingBotsEnabled(),
            siteSettings.maintenance(),
            roundTypes.available().stream()
                .map(game -> {
                  GameScore score = scores.get(game.id());
                  return new SiteGameView(
                      game.id(),
                      game.name(),
                      !siteSettings.isSwitchedOff(game.id()),
                      game.offered() ? null : game.notOfferedReason(),
                      score == null ? null : score.average(),
                      score == null ? 0 : score.ratings());
                })
                .toList()));
  }

  private void replyWithProfileOf(WebSocketSession session, Account account) {
    participants.reply(
        session, StatsProjection.profileViewOf(account, evenings.historyOf(account.id())));
  }

  private void signIn(WebSocketSession session, Account account) {
    AccountSessions.SignInGranted granted = accountSessions.signIn(session, account);
    tellSignedOut(granted.signedOutElsewhere());
    participants.reply(session, signedIn(granted.signInKey(), account));
  }

  private void takeOrMoveSeat(
      WebSocketSession session, String code, JoinRoom request, Optional<Account> account) {
    Optional<Nickname> earlierSeat =
        account.flatMap(signedIn -> rooms.find(code).seatOf(signedIn.id()));
    var nickname = new Nickname(request.nickname());
    Nickname seated = earlierSeat.orElse(nickname);
    Room joined =
        earlierSeat.isPresent()
            ? seatMovedHere(
                new Seat(code, seated), room -> room.withSeatTakenOverBy(seated, request.avatar()))
            : rooms.change(
                code,
                room -> room.joinedBy(nickname, request.team(), request.avatar(), idOf(account)));
    takeSeat(session, joined, seated);
    account.ifPresent(signedIn -> saveFigureOfSeat(session, signedIn, request.avatar()));
  }

  private Room seatMovedHere(Seat seat, UnaryOperator<Room> takeover) {
    participants
        .withdrawSeat(seat)
        .ifPresent(earlierDevice -> participants.reply(earlierDevice, new SeatMovedAway()));
    return rooms.change(seat.roomCode(), takeover);
  }

  // Does not tell whether there is such a room, or room codes could be tried out here.
  private Seat seatOfAccountIn(@Nullable String code, Account account) {
    return Optional.ofNullable(code)
        .filter(rooms::contains)
        .flatMap(known ->
            rooms.find(known).placesOf(account.id()).stream()
                .findFirst()
                .map(place -> new Seat(known, place)))
        .orElseThrow(() -> new RejectionException("In diesem Raum hast du keinen Platz mehr."));
  }

  // The account may play on one device and be the room admin on another, such as the television.
  private void closeRoomOf(Account account, String code) {
    Room room = rooms.find(code);
    closeRoomFrom(
        room.placesOf(account.id()).stream()
            .filter(room::isAdmin)
            .findFirst()
            .map(admin -> new Seat(code, admin))
            .orElseGet(() -> seatOfAccountIn(code, account)));
  }

  private void replyWithRoomsOf(WebSocketSession session, Account account) {
    participants.reply(session, RoomProjection.roomsOf(account.id(), rooms.all(), roundTypes));
  }

  private static @Nullable UUID idOf(Optional<Account> account) {
    return account.map(Account::id).orElse(null);
  }

  private void saveFigureOfSeat(WebSocketSession session, Account account, Avatar figureOfSeat) {
    participants.reply(session, signedIn(null, accounts.saveAvatar(account, figureOfSeat)));
  }

  // The seat is looked up again within the turn of its room: it may have moved to another device.
  private void endAccountOfSeatHeldBy(WebSocketSession session, UUID account) {
    participants
        .seatIfAny(session)
        .ifPresent(seat ->
            inTurnOfRoomIfStillThere(
                seat.roomCode(),
                () ->
                    participants
                        .seatIfAny(session)
                        .ifPresent(held ->
                            rooms.change(
                                held.roomCode(),
                                room -> room.withAccountEndedAt(held.nickname(), account)))));
  }

  private void tellSignedOut(Set<WebSocketSession> connections) {
    connections.forEach(connection -> participants.reply(connection, new SignedOut()));
  }

  private static SignedIn signedIn(@Nullable String signInKey, Account account) {
    return new SignedIn(
        signInKey, account.username(), account.nickname().value(), account.avatar());
  }

  private Map<String, Object> settingsOf(AddPlaylistEntry addPlaylistEntry) {
    Map<String, Object> settings = addPlaylistEntry.settings();
    return settings == null
        ? roundTypes.defaultSettingsOf(roundTypes.roundType(addPlaylistEntry.roundType()))
        : roundTypes.validSettings(addPlaylistEntry.roundType(), settings);
  }

  private void changeRoomAndTell(
      WebSocketSession session, BiFunction<Room, Nickname, RoomChange> changeByRequester) {
    Seat seat = participants.seatOf(session);
    inTurnOf(
        seat.roomCode(),
        () ->
            showAndTell(
                changeKeepingTime(
                    seat.roomCode(), room -> changeByRequester.apply(room, seat.nickname()))));
  }

  private void changeRoomOf(
      WebSocketSession session, BiFunction<Room, Nickname, Room> changeByRequester) {
    changeRoomAndTell(
        session,
        (room, requester) -> RoomChange.withoutEffects(changeByRequester.apply(room, requester)));
  }

  // Runs within the turn of the room, so no other change can come between finding and storing.
  private RoomChange changeKeepingTime(String roomCode, Function<Room, RoomChange> change) {
    Room before = rooms.find(roomCode);
    RoomChange changed = withReadingTimeSince(before, change.apply(before));
    if (changed.light()) {
      changeLightly(roomCode, changed.room());
    } else {
      rooms.change(roomCode, room -> changed.room());
    }
    scheduleRoundTimeUpIfNew(before, changed.room());
    scheduleRoundWakeUpIfNew(before, changed.room());
    scheduleRoundChangeIfNew(
        before.introEndsAt(),
        changed.room().introEndsAt(),
        changed.room().code(),
        room -> room.withIntroEndedIfDue(clock.instant()));
    scheduleRoundChangeIfNew(
        before.breakEndsAt(),
        changed.room().breakEndsAt(),
        changed.room().code(),
        room -> room.withBreakEndedIfDue(clock.instant(), roundTypes));
    scheduleRoundChangeIfNew(
        before.leadEndsAt(),
        changed.room().leadEndsAt(),
        changed.room().code(),
        room -> room.withLeadEndedIfDue(clock.instant()));
    scheduleRoundChangeIfNew(
        before.readingEndsAt(),
        changed.room().readingEndsAt(),
        changed.room().code(),
        room -> room.withReadingEndedIfDue(clock.instant(), roundTypes));
    scheduleRoundChangeIfNew(
        before.standingsEndAt(),
        changed.room().standingsEndAt(),
        changed.room().code(),
        room -> room.withStandingsEndedIfDue(clock.instant(), roundTypes));
    scheduleRoundChangeIfNew(
        before.voteEndsAt(),
        changed.room().voteEndsAt(),
        changed.room().code(),
        room -> room.withVoteClosedIfDue(clock.instant()));
    scheduleRoundChangeIfNew(
        before.votedEveningStartsAt(),
        changed.room().votedEveningStartsAt(),
        changed.room().code(),
        room ->
            room.withVotedEveningStartedIfDue(
                clock.instant(), ThreadLocalRandom.current().nextLong(), roundTypes, introEnabled));
    scheduleRoundChangeIfNew(
        before.ratingEndsAt(),
        changed.room().ratingEndsAt(),
        changed.room().code(),
        room -> room.withRatingClosedIfDue(clock.instant(), roundTypes));
    scheduleViewIfNew(before.leadLandsAt(), changed.room().leadLandsAt(), changed.room().code());
    scheduleBotTurns(changed.room());
    return new RoomChange(
        changed.room(),
        Stream.concat(
                changed.effects().stream(),
                TransitionEffects.between(before, changed.room()).stream())
            .toList(),
        changed.light());
  }

  private RoomChange withReadingTimeSince(Room before, RoomChange changed) {
    Room reading = changed.room().withReadingTimeSince(before, clock.instant(), pace.reading());
    return reading.equals(changed.room()) ? changed : new RoomChange(reading, changed.effects());
  }

  // Light changes are saved at most every SAVE_OF_LIGHT_CHANGES, so that a drawing that grows many
  // times a second does not save the room each time.
  private void changeLightly(String roomCode, Room changed) {
    if (rooms.changeLightly(roomCode, room -> changed)) {
      timer.schedule(
          clock.instant().plus(SAVE_OF_LIGHT_CHANGES),
          () -> inTurnOfRoomIfStillThere(roomCode, () -> rooms.saveIfUnsaved(roomCode)));
    }
  }

  private void showAndTell(RoomChange change) {
    if (!change.light()) {
      participants.showToEveryoneIn(change.room());
    }
    participants.tellEveryoneIn(change.room(), change.effects());
  }

  private void scheduleRoundTimeUpIfNew(Room before, Room after) {
    scheduleRoundChangeIfNew(
        before.roundDeadline(),
        after.roundDeadline(),
        after.code(),
        room -> room.withRoundTimeUpIfDue(clock.instant(), pace.standings()));
  }

  private void scheduleRoundWakeUpIfNew(Room before, Room after) {
    scheduleRoundChangeIfNew(
        before.roundWakeUp(),
        after.roundWakeUp(),
        after.code(),
        room -> room.withRoundWakeUpIfDue(clock.instant(), pace.standings()));
  }

  private void scheduleRoundChangeIfNew(
      Optional<Instant> momentBefore,
      Optional<Instant> momentAfter,
      String roomCode,
      Function<Room, RoomChange> changeIfDue) {
    momentAfter
        .filter(moment -> !momentBefore.equals(Optional.of(moment)))
        .ifPresent(moment ->
            timer.schedule(
                moment,
                () ->
                    inTurnOfRoomIfStillThere(
                        roomCode, () -> changeRoundIfDue(roomCode, changeIfDue))));
  }

  // When the wheel stops, hidden games are revealed: everyone gets a new view of the room.
  private void scheduleViewIfNew(
      Optional<Instant> momentBefore, Optional<Instant> momentAfter, String roomCode) {
    momentAfter
        .filter(moment -> !momentBefore.equals(Optional.of(moment)))
        .ifPresent(moment ->
            timer.schedule(
                moment,
                () ->
                    inTurnOfRoomIfStillThere(
                        roomCode, () -> participants.showToEveryoneIn(rooms.find(roomCode)))));
  }

  private static <T> T requireValue(@Nullable T value) {
    if (value == null) {
      throw new RejectionException("Diese Einstellung gibt es nicht.");
    }
    return value;
  }

  // A bot acts by the same rules as a player; its move is asked for anew when it is due, so a move
  // that the round has overtaken meanwhile comes to nothing.
  private void scheduleBotTurns(Room room) {
    for (BotTurn turn : room.botTurns(botMinds.ofRoom(room.code()))) {
      String planned = room.code() + "/" + turn.bot().value() + "/" + turn.at();
      if (plannedBotTurns.add(planned)) {
        timer.schedule(
            turn.at(),
            () -> {
              plannedBotTurns.remove(planned);
              inTurnOfRoomIfStillThere(
                  room.code(),
                  () ->
                      changeRoundIfDue(
                          room.code(),
                          due ->
                              due.withBotMoveIfDue(
                                  turn.bot(), clock.instant(), botMinds.ofRoom(room.code()))));
            });
      }
    }
  }

  private void changeRoundIfDue(String roomCode, Function<Room, RoomChange> changeIfDue) {
    Room before = rooms.find(roomCode);
    RoomChange change = changeKeepingTime(roomCode, changeIfDue);
    if (!change.room().equals(before)) {
      showAndTell(change);
    }
  }

  // Events of one room are handled one after the other, each including the views it causes.
  // Otherwise a participant could be shown an older state of the room after a newer one.
  private void inTurnOf(String roomCode, Runnable event) {
    synchronized (turns.computeIfAbsent(roomCode, code -> new Object())) {
      event.run();
      siteAdmins.roomsChanged();
    }
  }

  boolean takesTurnsFor(String roomCode) {
    return turns.containsKey(roomCode);
  }

  // A room that is gone already gets no turn, so that no turn outlives its room.
  private void inTurnOfRoomIfStillThere(String roomCode, Runnable event) {
    if (!rooms.contains(roomCode)) {
      return;
    }
    inTurnOf(
        roomCode,
        () -> {
          if (rooms.contains(roomCode)) {
            event.run();
          }
        });
  }

  private void takeSeat(WebSocketSession session, Room room, Nickname nickname) {
    String sessionKey =
        participants.seatWithNewSessionKey(session, new Seat(room.code(), nickname));
    participants.tellThenShowToEveryoneIn(session, new SeatGranted(sessionKey), room);
  }

  // The seat is looked up within the turn of its room: it may have moved to a newer connection.
  private void leaveRoom(WebSocketSession session) {
    Seat seat = participants.seatOf(session);
    RoomChange change =
        changeKeepingTime(
            seat.roomCode(), found -> found.leftBy(seat.nickname(), clock.instant(), roundTypes));
    participants.surrenderSeatAndSessionKeyOf(session);
    scheduleDeletionIfAbandoned(change.room());
    participants.reply(session, new RoomLeft());
    showAndTell(change);
  }

  private void removePlayer(WebSocketSession session, String nickname) {
    Seat seatOfRequester = participants.seatOf(session);
    var removed = new Seat(seatOfRequester.roomCode(), new Nickname(nickname));
    RoomChange change =
        changeKeepingTime(
            removed.roomCode(),
            found ->
                found.withPlayerRemovedBy(
                    seatOfRequester.nickname(), removed.nickname(), clock.instant(), roundTypes));
    participants
        .surrenderSeatOfRemovedPlayer(removed)
        .ifPresent(connection -> participants.reply(connection, new RemovedFromRoom()));
    showAndTell(change);
  }

  private void closeOwnRoom(WebSocketSession session) {
    closeRoomFrom(participants.seatOf(session));
  }

  private void closeRoomFrom(Seat seat) {
    rooms.find(seat.roomCode()).requireClosableBy(seat.nickname());
    delete(seat.roomCode(), new RoomClosed());
  }

  private void movePlayer(WebSocketSession session, MovePlayer movePlayer) {
    Seat seatOfRequester = participants.seatOf(session);
    participants.showToEveryoneIn(
        rooms.change(
            seatOfRequester.roomCode(),
            room ->
                room.withPlayerMovedBy(
                    seatOfRequester.nickname(),
                    new Nickname(movePlayer.nickname()),
                    movePlayer.team(),
                    clock.instant())));
  }

  // The key is looked up again within the turn of its room: the player may have left meanwhile.
  private void resumeSeat(WebSocketSession session, String sessionKey) {
    participants
        .seatHeldWith(sessionKey)
        .ifPresentOrElse(
            seat -> {
              participants.moveSeatTo(session, seat);
              participants.showToEveryoneIn(
                  rooms.change(seat.roomCode(), room -> room.withPlayerBack(seat.nickname())));
            },
            () -> tellWhyThereIsNoSeat(session, sessionKey));
  }

  private void tellWhyThereIsNoSeat(WebSocketSession session, String sessionKey) {
    participants.reply(
        session,
        participants.forgetRemovalOfPlayerWith(sessionKey)
            ? new RemovedFromRoom()
            : new RoomLeft());
  }

  private void leaveSeatBehind(WebSocketSession session, Seat seat) {
    if (participants.vacateSeatStillHeldBy(session)) {
      RoomChange change =
          changeKeepingTime(
              seat.roomCode(),
              found ->
                  RoomChange.withoutEffects(
                      found
                          .withPlayerAway(seat.nickname(), clock.instant())
                          .withNextRoundIfEveryConnectedPlayerIsReady(
                              clock.instant(), roundTypes)));
      scheduleAdminHandoverIfPending(change.room());
      scheduleDeletionIfAbandoned(change.room());
      showAndTell(change);
    }
  }

  private void scheduleAdminHandoverIfPending(Room room) {
    if (room.adminHandoverAt() != null) {
      timer.schedule(
          room.adminHandoverAt(),
          () -> inTurnOfRoomIfStillThere(room.code(), () -> handOverAdminIfDue(room.code())));
    }
  }

  private void scheduleDeletionIfAbandoned(Room room) {
    room.abandonedAt()
        .ifPresent(moment ->
            timer.schedule(
                moment,
                () -> inTurnOfRoomIfStillThere(room.code(), () -> deleteIfAbandoned(room.code()))));
  }

  // An event still waiting for the turn of the deleted room finds the room gone once it gets it.
  private void deleteIfAbandoned(String roomCode) {
    if (rooms.find(roomCode).isAbandonedAt(clock.instant())) {
      delete(roomCode, new RoomDeleted());
    }
  }

  private void delete(String roomCode, ServerMessage farewell) {
    rooms.delete(roomCode);
    aiKeySettings.forgetRoom(roomCode);
    participants.forgetRoom(roomCode, farewell);
    turns.remove(roomCode);
  }

  private void handOverAdminIfDue(String roomCode) {
    Room before = rooms.find(roomCode);
    Room after = rooms.change(roomCode, room -> room.withAdminHandedOverIfDue(clock.instant()));
    if (!after.equals(before)) {
      participants.showToEveryoneIn(after);
    }
  }
}
