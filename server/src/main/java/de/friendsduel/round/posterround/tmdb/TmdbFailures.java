package de.friendsduel.round.posterround.tmdb;

import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClientResponseException;

final class TmdbFailures {

  private TmdbFailures() {}

  static String describe(RuntimeException failure) {
    return switch (failure) {
      case TmdbClient.TmdbKeyMissing missing -> "No TMDB API key is set";
      case HttpClientErrorException.Unauthorized rejected ->
          "TMDB rejected the API key; replace it in the Einstellungen of the site admin area";
      case RestClientResponseException answered ->
          "TMDB failed with HTTP status " + answered.getStatusCode().value();
      case ResourceAccessException unreachable -> "TMDB is unreachable";
      default -> "TMDB failed with an unexpected answer";
    };
  }
}
