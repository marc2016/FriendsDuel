package de.friendsduel.round.posterround.tmdb;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClientException;

class TmdbFailuresTest {

  private static final String ADDRESS_WITH_KEY =
      "http://localhost/3/discover/movie?api_key=secret-key";

  @Test
  void anUnreachableTmdbIsDescribedWithoutTheAddressItWasAskedAt() {
    var unreachable =
        new ResourceAccessException(
            "I/O error on GET request for \"" + ADDRESS_WITH_KEY + "\": Connection refused",
            new IOException("Connection refused"));

    assertThat(TmdbFailures.describe(unreachable)).isEqualTo("TMDB is unreachable");
  }

  @Test
  void aRejectedKeyIsDescribedWithThePlaceToReplaceIt() {
    var rejected =
        HttpClientErrorException.create(
            HttpStatus.UNAUTHORIZED,
            "Unauthorized",
            HttpHeaders.EMPTY,
            "{\"status_message\":\"Invalid API key\"}".getBytes(StandardCharsets.UTF_8),
            StandardCharsets.UTF_8);

    assertThat(TmdbFailures.describe(rejected))
        .isEqualTo(
            "TMDB rejected the API key; replace it in the Einstellungen of the site admin area");
  }

  @Test
  void anotherErrorStatusIsDescribedByItsCodeAlone() {
    var failed =
        HttpServerErrorException.create(
            HttpStatus.SERVICE_UNAVAILABLE,
            "Service Unavailable at " + ADDRESS_WITH_KEY,
            HttpHeaders.EMPTY,
            ADDRESS_WITH_KEY.getBytes(StandardCharsets.UTF_8),
            StandardCharsets.UTF_8);

    assertThat(TmdbFailures.describe(failed)).isEqualTo("TMDB failed with HTTP status 503");
  }

  @Test
  void anUnexpectedAnswerIsDescribedWithoutItsMessage() {
    var unexpected =
        new RestClientException("Error while extracting response of " + ADDRESS_WITH_KEY);

    assertThat(TmdbFailures.describe(unexpected))
        .isEqualTo("TMDB failed with an unexpected answer");
  }

  @Test
  void aMissingKeyIsDescribedAsSuch() {
    assertThat(TmdbFailures.describe(new TmdbClient.TmdbKeyMissing()))
        .isEqualTo("No TMDB API key is set");
  }
}
