package de.friendsduel.round.posterround.tmdb;

import de.friendsduel.round.posterround.ConditionalOnTmdbApiKey;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
@ConditionalOnTmdbApiKey
class PosterImageController {

  private static final String ONE_HOUR_ON_THE_DEVICE = "private, max-age=3600";

  private final PosterImageTokens tokens;
  private final PosterImages images;

  PosterImageController(PosterImageTokens tokens, PosterImages images) {
    this.tokens = tokens;
    this.images = images;
  }

  @GetMapping("/poster-images/{token}")
  ResponseEntity<byte[]> posterImage(@PathVariable String token) {
    return tokens
        .imageOf(token)
        .map(image ->
            images
                .jpegOf(image)
                .map(jpeg ->
                    ResponseEntity.ok()
                        .contentType(MediaType.IMAGE_JPEG)
                        .header(HttpHeaders.CACHE_CONTROL, ONE_HOUR_ON_THE_DEVICE)
                        .body(jpeg))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).build()))
        .orElseGet(() -> ResponseEntity.notFound().build());
  }
}
