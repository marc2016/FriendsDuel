package de.friendsduel.speech;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class SpokenTextTest {

  @ParameterizedTest
  @CsvSource(
      delimiter = '|',
      quoteCharacter = '`',
      textBlock =
          """
          Kaffee kochen.                         | Kaffee kochen
          Ähm, Kaffee kochen!                    | Kaffee kochen
          Also, ich sag mal, äh, Zähne putzen    | Zähne putzen
          „Der lange Winter“                     | Der lange Winter
          Ich glaube Nebelhafen                  | Nebelhafen
          Also                                   | Also
          Also sprach Zarathustra                | Also sprach Zarathustra
          Das ist Wahnsinn                       | Das ist Wahnsinn
          Findet Nemo?                           | Findet Nemo
          Ähren sammeln                          | Ähren sammeln
          Zeig mal, also echt                    | Zeig mal, also echt
          Mission: Impossible                    | Mission: Impossible
          [Musik]                                | ``
          Untertitel der Amara.org-Community     | ``
          Äh ... hm                              | ``
          """)
  void keepsOnlyTheAnswer(String transcript, String answer) {
    assertThat(SpokenText.answerIn(transcript)).isEqualTo(answer);
  }
}
