package de.friendsduel.connection;

import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Room;
import de.friendsduel.room.RoomRegistry;
import de.friendsduel.round.RoundAction;
import de.friendsduel.speech.SpeechClient;
import de.friendsduel.speech.SpeechService;
import de.friendsduel.speech.SpeechServices;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.jspecify.annotations.Nullable;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

/**
 * Turns the recording of a spoken answer into text for the player who may answer right now. The
 * phone then sends that text like a typed answer. The recording is kept nowhere.
 */
@RestController
class SpokenAnswerController {

  private static final Logger LOG = LoggerFactory.getLogger(SpokenAnswerController.class);
  private static final String SESSION_KEY = "X-Session-Key";

  /** Ten seconds of 16 kHz mono with 16 bits, and a little more for the header. */
  static final int MAX_BYTES = 10 * 16_000 * 2 + 1024;

  private static final String SITE = "";

  /**
   * @param service who gets the recording, for the players to know
   */
  record SpeechOffer(String service) {}

  record SpokenAnswer(String text) {}

  private final Participants participants;
  private final RoomRegistry rooms;
  private final SpeechServices services;
  private final SpeechClient client;
  private final Clock clock;
  private final int dailyRecordings;
  private final Set<Seat> speaking = ConcurrentHashMap.newKeySet();
  private final Map<String, Integer> recordingsTodayByPayer = new HashMap<>();
  private LocalDate day;

  SpokenAnswerController(
      Participants participants,
      RoomRegistry rooms,
      SpeechServices services,
      SpeechClient client,
      Clock clock,
      @Value("${friendsduel.speech.daily-recordings:1000}") int dailyRecordings) {
    this.participants = participants;
    this.rooms = rooms;
    this.services = services;
    this.client = client;
    this.clock = clock;
    this.dailyRecordings = dailyRecordings;
    this.day = today();
  }

  @GetMapping("/spoken-answers")
  ResponseEntity<SpeechOffer> offer(
      @RequestHeader(name = SESSION_KEY, required = false) @Nullable String sessionKey) {
    return participants
        .seatHeldWith(sessionKey)
        .flatMap(seat -> services.forRoom(seat.roomCode()))
        .map(service -> ResponseEntity.ok(new SpeechOffer(service.name())))
        .orElseGet(() -> ResponseEntity.noContent().build());
  }

  @PostMapping(path = "/spoken-answers", consumes = "audio/wav")
  ResponseEntity<SpokenAnswer> understand(
      @RequestHeader(name = SESSION_KEY, required = false) @Nullable String sessionKey,
      InputStream recording)
      throws IOException {
    Optional<Seat> seat = participants.seatHeldWith(sessionKey).filter(this::mayAnswer);
    if (seat.isEmpty()) {
      return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
    }
    byte[] wav = recording.readNBytes(MAX_BYTES + 1);
    if (wav.length > MAX_BYTES) {
      return ResponseEntity.status(HttpStatus.CONTENT_TOO_LARGE).build();
    }
    if (!isWav(wav)) {
      return ResponseEntity.badRequest().build();
    }
    String roomCode = seat.get().roomCode();
    Optional<SpeechService> service = services.forRoom(roomCode);
    if (service.isEmpty()) {
      return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).build();
    }
    if (!speaking.add(seat.get())) {
      return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).build();
    }
    try {
      if (!withinDailyLimit(services.paidByRoom(roomCode) ? roomCode : SITE)) {
        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).build();
      }
      return client
          .answerIn(wav, service.get())
          .map(text -> ResponseEntity.ok(new SpokenAnswer(text)))
          .orElseGet(() -> ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).build());
    } finally {
      speaking.remove(seat.get());
    }
  }

  private boolean mayAnswer(Seat seat) {
    try {
      Room room = rooms.find(seat.roomCode());
      return room.allows(seat.nickname(), RoundAction.ANSWER);
    } catch (RejectionException roomIsGone) {
      return false;
    }
  }

  private static boolean isWav(byte[] recording) {
    return recording.length > 44
        && startsAt(recording, 0, "RIFF")
        && startsAt(recording, 8, "WAVE");
  }

  private static boolean startsAt(byte[] recording, int offset, String mark) {
    byte[] expected = mark.getBytes(StandardCharsets.US_ASCII);
    return Arrays.equals(recording, offset, offset + expected.length, expected, 0, expected.length);
  }

  private synchronized boolean withinDailyLimit(String payer) {
    LocalDate now = today();
    if (!now.equals(day)) {
      day = now;
      recordingsTodayByPayer.clear();
    }
    int before = recordingsTodayByPayer.merge(payer, 1, Integer::sum) - 1;
    if (before == dailyRecordings) {
      LOG.warn("Daily limit of {} spoken answers reached", dailyRecordings);
    }
    return before < dailyRecordings;
  }

  private LocalDate today() {
    return LocalDate.ofInstant(clock.instant(), ZoneOffset.UTC);
  }
}
