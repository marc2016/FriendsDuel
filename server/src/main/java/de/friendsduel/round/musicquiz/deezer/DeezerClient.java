package de.friendsduel.round.musicquiz.deezer;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.jspecify.annotations.Nullable;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/**
 * Asks the public Deezer API, which needs no key, for tracks and their previews. Deezer answers
 * errors with status 200 and an error object: "no data" (code 800) means the track is missing,
 * every other error, like the quota (code 4), counts as unreachable.
 */
@Component
public class DeezerClient {

  private static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(3);
  private static final Duration READ_TIMEOUT = Duration.ofSeconds(5);
  private static final int NO_DATA = 800;
  private static final int MAX_DOWNLOAD_BYTES = 4 * 1024 * 1024;
  private static final String USER_AGENT = "FriendsDuel";

  private record Error(int code, @Nullable String message) {}

  private record Artist(@Nullable String name) {}

  private record Album(@JsonProperty("cover_medium") @Nullable String coverMedium) {}

  private record Track(
      @Nullable Long id,
      @Nullable Boolean readable,
      @Nullable String title,
      @JsonProperty("title_short") @Nullable String titleShort,
      @JsonProperty("title_version") @Nullable String titleVersion,
      @Nullable String preview,
      @Nullable Artist artist,
      @Nullable Album album,
      @Nullable Error error) {}

  private record SearchPage(@Nullable List<Track> data, @Nullable Error error) {}

  /** A track a search found, with what tells whether it is the meant recording. */
  public record SearchHit(DeezerTrack track, String titleShort, String titleVersion) {}

  private final RestClient api;
  private final RestClient downloads;

  public DeezerClient(
      @Value("${friendsduel.deezer.base-url:https://api.deezer.com}") String baseUrl) {
    var requests =
        new JdkClientHttpRequestFactory(
            HttpClient.newBuilder()
                .connectTimeout(CONNECT_TIMEOUT)
                .followRedirects(HttpClient.Redirect.NORMAL)
                .build());
    requests.setReadTimeout(READ_TIMEOUT);
    this.api =
        RestClient.builder()
            .requestFactory(requests)
            .baseUrl(baseUrl)
            .defaultHeader(HttpHeaders.USER_AGENT, USER_AGENT)
            .build();
    this.downloads =
        RestClient.builder()
            .requestFactory(requests)
            .defaultHeader(HttpHeaders.USER_AGENT, USER_AGENT)
            .build();
  }

  /** The track with a preview, or empty if Deezer has none for it. */
  public Optional<DeezerTrack> track(long trackId) {
    Track track = get(() -> api.get().uri("/track/{id}", Map.of("id", trackId)), Track.class);
    if (track.error() != null) {
      if (track.error().code() == NO_DATA) {
        return Optional.empty();
      }
      throw new DeezerUnreachable("Deezer answered with error " + track.error().code());
    }
    return playable(track);
  }

  public List<SearchHit> search(String query) {
    SearchPage page =
        get(
            () ->
                api.get()
                    .uri(builder ->
                        builder.path("/search").queryParam("q", "{q}").build(Map.of("q", query))),
            SearchPage.class);
    if (page.error() != null) {
      if (page.error().code() == NO_DATA) {
        return List.of();
      }
      throw new DeezerUnreachable("Deezer answered with error " + page.error().code());
    }
    return page.data() == null
        ? List.of()
        : page.data().stream()
            .flatMap(track ->
                playable(track).stream()
                    .map(found ->
                        new SearchHit(
                            found,
                            track.titleShort() == null ? found.title() : track.titleShort(),
                            track.titleVersion() == null ? "" : track.titleVersion())))
            .toList();
  }

  /** Downloads a preview or cover from an address Deezer gave. */
  public byte[] download(String url) {
    try {
      return downloads
          .get()
          .uri(URI.create(url))
          .exchange((request, response) -> {
            if (response.getStatusCode().isError()) {
              throw new DeezerUnreachable("Deezer answered " + response.getStatusCode());
            }
            try (InputStream body = response.getBody()) {
              byte[] read = body.readNBytes(MAX_DOWNLOAD_BYTES + 1);
              if (read.length > MAX_DOWNLOAD_BYTES) {
                throw new DeezerUnreachable("Deezer answered with a file over 4 MB");
              }
              return read;
            }
          });
    } catch (RestClientException | IllegalArgumentException failed) {
      throw new DeezerUnreachable("Deezer could not be reached", failed);
    }
  }

  private static Optional<DeezerTrack> playable(Track track) {
    if (track.id() == null
        || !Boolean.TRUE.equals(track.readable())
        || track.preview() == null
        || track.preview().isBlank()) {
      return Optional.empty();
    }
    return Optional.of(
        new DeezerTrack(
            track.id(),
            track.title() == null ? "" : track.title(),
            track.artist() == null || track.artist().name() == null ? "" : track.artist().name(),
            track.preview(),
            track.album() == null ? null : track.album().coverMedium()));
  }

  private interface Request {
    RestClient.RequestHeadersSpec<?> spec();
  }

  private static <T> T get(Request request, Class<T> type) {
    try {
      T body = request.spec().retrieve().body(type);
      if (body == null) {
        throw new DeezerUnreachable("Deezer answered without a body");
      }
      return body;
    } catch (RestClientException failed) {
      throw new DeezerUnreachable("Deezer could not be reached", failed);
    }
  }
}
