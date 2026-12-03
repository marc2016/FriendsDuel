package de.friendsduel.round.posterround.tmdb;

import com.fasterxml.jackson.annotation.JsonProperty;
import de.friendsduel.round.posterround.ConditionalOnTmdbApiKey;
import java.io.IOException;
import java.io.InputStream;
import java.net.http.HttpClient;
import java.time.Duration;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import org.jspecify.annotations.Nullable;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.util.UriBuilder;

@Component
@ConditionalOnTmdbApiKey
public class TmdbClient {

  private static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(3);
  private static final Duration READ_TIMEOUT = Duration.ofSeconds(5);
  private static final String POSTER_SIZE = "/w500";
  private static final int MAX_POSTER_BYTES = 2 * 1024 * 1024;

  private record DiscoverPage(@Nullable List<@Nullable DiscoverResult> results) {}

  private record DiscoverResult(
      int id,
      @Nullable String title,
      @JsonProperty("original_title") @Nullable String originalTitle,
      @JsonProperty("poster_path") @Nullable String posterPath) {}

  private record MovieImages(@Nullable List<MovieImage> posters) {}

  private record MovieImage(
      @JsonProperty("file_path") String filePath,
      @JsonProperty("iso_639_1") @Nullable String language,
      @JsonProperty("vote_average") double voteAverage) {}

  private final Optional<String> keyAsParameter;
  private final RestClient rest;
  private final RestClient images;

  public TmdbClient(
      @Value("${friendsduel.tmdb.api-key}") String apiKey,
      @Value("${friendsduel.tmdb.api-url:https://api.themoviedb.org/3}") String apiUrl,
      @Value("${friendsduel.tmdb.image-url:https://image.tmdb.org/t/p}") String imageUrl) {
    // v4 read access tokens are JWTs and go into a header; v3 keys go into the query.
    boolean readAccessToken = apiKey.contains(".");
    this.keyAsParameter = readAccessToken ? Optional.empty() : Optional.of(apiKey);
    var requests =
        new JdkClientHttpRequestFactory(
            HttpClient.newBuilder().connectTimeout(CONNECT_TIMEOUT).build());
    requests.setReadTimeout(READ_TIMEOUT);
    var builder = RestClient.builder().requestFactory(requests).baseUrl(apiUrl);
    if (readAccessToken) {
      builder.defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey);
    }
    this.rest = builder.build();
    this.images = RestClient.builder().requestFactory(requests).baseUrl(imageUrl).build();
  }

  public List<Movie> discover(MovieSelection selection, int page) {
    DiscoverPage found =
        rest.get()
            .uri(uri ->
                narrowedTo(
                        selection,
                        withKey(uri.path("/discover/movie"))
                            .queryParam("language", "de-DE")
                            .queryParam("sort_by", "popularity.desc")
                            .queryParam("include_adult", false)
                            .queryParam("include_video", false)
                            .queryParam("vote_count.gte", 500)
                            .queryParam("page", page))
                    .build())
            .retrieve()
            .body(DiscoverPage.class);
    if (found == null || found.results() == null) {
      throw new RestClientException("TMDB answered without results");
    }
    return found.results().stream()
        .filter(result -> result != null && result.title() != null && result.posterPath() != null)
        .map(result ->
            new Movie(result.id(), result.title(), result.originalTitle(), result.posterPath()))
        .toList();
  }

  public Optional<String> textlessPosterPath(int movieId) {
    MovieImages found =
        rest.get()
            .uri(uri ->
                withKey(uri.path("/movie/{id}/images"))
                    .queryParam("include_image_language", "null")
                    .build(movieId))
            .retrieve()
            .body(MovieImages.class);
    return found == null || found.posters() == null
        ? Optional.empty()
        : found.posters().stream()
            .filter(poster -> poster.language() == null)
            .max(Comparator.comparingDouble(MovieImage::voteAverage))
            .map(MovieImage::filePath);
  }

  public byte[] poster(String path) {
    return images
        .get()
        .uri(POSTER_SIZE + path)
        .exchange((request, response) -> {
          if (response.getStatusCode().isError()) {
            throw new RestClientException("TMDB answered " + response.getStatusCode());
          }
          try (InputStream body = response.getBody()) {
            return atMostTwoMegabytesOf(body);
          }
        });
  }

  private static byte[] atMostTwoMegabytesOf(InputStream body) throws IOException {
    byte[] read = body.readNBytes(MAX_POSTER_BYTES + 1);
    if (read.length > MAX_POSTER_BYTES) {
      throw new RestClientException("TMDB answered with a poster over 2 MB");
    }
    return read;
  }

  private UriBuilder withKey(UriBuilder uri) {
    return uri.queryParamIfPresent("api_key", keyAsParameter);
  }

  private static UriBuilder narrowedTo(MovieSelection selection, UriBuilder uri) {
    return switch (selection) {
      case MovieSelection.Popular popular -> uri;
      case MovieSelection.Decade decade ->
          uri.queryParam("primary_release_date.gte", decade.firstYear() + "-01-01")
              .queryParam("primary_release_date.lte", decade.firstYear() + 9 + "-12-31");
      case MovieSelection.Genre genre -> uri.queryParam("with_genres", genre.genre().tmdbId());
    };
  }
}
