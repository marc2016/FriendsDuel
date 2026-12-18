package de.friendsduel.whoami;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class WhoAmITermTest {

  @Test
  void aTermKeepsItsFormsAndTraitsWhenTheSourcesChangeLater() {
    List<String> accepted = new ArrayList<>(List.of("Pumuckl"));
    Map<String, Object> traits = new HashMap<>();
    traits.put("groesse", null);
    WhoAmITerm term =
        new WhoAmITerm("wer-fi-0001", "figuren", "Pumuckl", "Figur", "leicht", accepted, traits);

    accepted.add("Kobold");
    traits.put("echt", false);

    assertThat(term.accepted()).containsExactly("Pumuckl");
    assertThat(term.traits()).containsOnlyKeys("groesse");
    assertThatThrownBy(() -> term.traits().put("echt", true))
        .isInstanceOf(UnsupportedOperationException.class);
  }
}
