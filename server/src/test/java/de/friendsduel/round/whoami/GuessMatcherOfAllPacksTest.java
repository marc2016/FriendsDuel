package de.friendsduel.round.whoami;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.whoami.WhoAmICatalog;
import de.friendsduel.whoami.WhoAmITerm;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class GuessMatcherOfAllPacksTest {

  @Autowired private WhoAmICatalog catalog;

  @Test
  void everyTermOfTheReviewedPacksIsRecognisedWithEachOfItsForms() {
    List<WhoAmITerm> terms = catalog.pick(Optional.empty(), Integer.MAX_VALUE, Set.of());

    List<String> unrecognised =
        terms.stream()
            .flatMap(term ->
                term.accepted().stream()
                    .filter(form -> !GuessMatcher.matches(form, term.accepted()))
                    .map(form -> "%s: „%s“".formatted(term.id(), form)))
            .toList();

    assertThat(terms).hasSize(1030);
    assertThat(unrecognised).isEmpty();
  }
}
