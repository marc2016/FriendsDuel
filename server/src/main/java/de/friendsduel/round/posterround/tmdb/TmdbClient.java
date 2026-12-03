package de.friendsduel.round.posterround.tmdb;

import com.fasterxml.jackson.annotation.JsonProperty;
import de.friendsduel.round.posterround.ConditionalOnTmdbApiKey;
import java.net.http.HttpClient;
import java.time.Duration;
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

  private record DiscoverPage(@Nullable List<DiscoverResult> results) {}

  private record DiscoverResult(
      int id,
      @Nullable String title,
      @JsonProperty("original_title") @Nullable String originalTitle,
      @JsonProperty("poster_path") @Nullable String posterPath) {}

  private final Optional<String> keyAsParameter;
  private final RestClient rest;

  public TmdbClient(
      @Value("${friendsduel.tmdb.api-key}") String apiKey,
      @Value("${friendsduel.tmdb.api-url:https://api.themoviedb.org/3}") String apiUrl) {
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
  }

  public List<Movie> discover(MovieSelection selection, int page) {
    DiscoverPage found =
        rest.get()
            .uri(uri ->
                narrowedTo(
                        selection,
                        uri.path("/discover/movie")
                            .queryParamIfPresent("api_key", keyAsParameter)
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
        .filter(result -> result.title() != null && result.posterPath() != null)
        .map(result ->
            new Movie(result.id(), result.title(), result.originalTitle(), result.posterPath()))
        .toList();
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
