package de.friendsduel.round.musicquiz.deezer;

import java.util.Optional;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
class MusicMediaController {

  private static final String ONE_HOUR_ON_THE_DEVICE = "private, max-age=3600";
  private static final MediaType AUDIO_MPEG = MediaType.parseMediaType("audio/mpeg");

  private final MusicTokens tokens;
  private final MusicSnippets snippets;

  MusicMediaController(MusicTokens tokens, MusicSnippets snippets) {
    this.tokens = tokens;
    this.snippets = snippets;
  }

  @GetMapping("/music-snippets/{token}")
  ResponseEntity<byte[]> snippet(@PathVariable String token) {
    return tokens
        .mediaOf(token)
        .filter(media -> !media.isCover())
        .map(media -> answer(snippets.snippet(media.trackId(), media.seconds()), AUDIO_MPEG))
        .orElseGet(() -> ResponseEntity.notFound().build());
  }

  @GetMapping("/music-covers/{token}")
  ResponseEntity<byte[]> cover(@PathVariable String token) {
    return tokens
        .mediaOf(token)
        .filter(MusicMedia::isCover)
        .map(media -> answer(snippets.cover(media.trackId()), MediaType.IMAGE_JPEG))
        .orElseGet(() -> ResponseEntity.notFound().build());
  }

  private static ResponseEntity<byte[]> answer(Optional<byte[]> bytes, MediaType type) {
    return bytes
        .map(body ->
            ResponseEntity.ok()
                .contentType(type)
                .header(HttpHeaders.CACHE_CONTROL, ONE_HOUR_ON_THE_DEVICE)
                .body(body))
        .orElseGet(() -> ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).build());
  }
}
