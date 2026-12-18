package de.friendsduel.picture;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class PictureRulesTest {

  static PictureEntry valid() {
    return new PictureEntry(
        "pic-ti-0001",
        "tiere",
        "Igel",
        List.of("Igel", "Braunbrustigel"),
        List.of("Tier"),
        List.of("Stachelschwein"),
        "leicht",
        "Igel.jpg",
        "Jörg Hempel",
        "CC BY-SA 2.0 de",
        "https://creativecommons.org/licenses/by-sa/2.0/de/",
        0.5,
        0.5);
  }

  static PictureEntry under(String licence, String licenceUrl) {
    PictureEntry v = valid();
    return new PictureEntry(
        v.id(),
        v.pack(),
        v.answer(),
        v.accepted(),
        v.tooGeneral(),
        v.confusions(),
        v.difficulty(),
        v.file(),
        v.author(),
        licence,
        licenceUrl,
        0.5,
        0.5);
  }

  @Test
  void aCompleteEntryIsValid() {
    assertThat(PictureRules.violationsOf(valid())).isEmpty();
  }

  @Test
  void
      entriesWithoutFileWithTheAnswerTooGeneralWithA61CharacterAnswerWithFocus15OrExtremeAreInvalid() {
    PictureEntry v = valid();
    List<PictureEntry> broken =
        List.of(
            new PictureEntry(
                v.id(),
                v.pack(),
                v.answer(),
                v.accepted(),
                v.tooGeneral(),
                v.confusions(),
                v.difficulty(),
                "",
                v.author(),
                v.licence(),
                v.licenceUrl(),
                0.5,
                0.5),
            new PictureEntry(
                v.id(),
                v.pack(),
                v.answer(),
                v.accepted(),
                List.of("Igel"),
                v.confusions(),
                v.difficulty(),
                v.file(),
                v.author(),
                v.licence(),
                v.licenceUrl(),
                0.5,
                0.5),
            new PictureEntry(
                v.id(),
                v.pack(),
                v.answer(),
                List.of("Igel", "x".repeat(61)),
                v.tooGeneral(),
                v.confusions(),
                v.difficulty(),
                v.file(),
                v.author(),
                v.licence(),
                v.licenceUrl(),
                0.5,
                0.5),
            new PictureEntry(
                v.id(),
                v.pack(),
                v.answer(),
                v.accepted(),
                v.tooGeneral(),
                v.confusions(),
                v.difficulty(),
                v.file(),
                v.author(),
                v.licence(),
                v.licenceUrl(),
                1.5,
                0.5),
            new PictureEntry(
                v.id(),
                v.pack(),
                v.answer(),
                v.accepted(),
                v.tooGeneral(),
                v.confusions(),
                "extrem",
                v.file(),
                v.author(),
                v.licence(),
                v.licenceUrl(),
                0.5,
                0.5));
    assertThat(broken)
        .allSatisfy(entry -> assertThat(PictureRules.violationsOf(entry)).isNotEmpty());
  }

  @ParameterizedTest
  @CsvSource({
    "gemeinfrei,",
    "Public domain,",
    "CC0,",
    "CC BY 2.0,https://creativecommons.org/licenses/by/2.0",
    "CC BY-SA 4.0,https://creativecommons.org/licenses/by-sa/4.0",
    "CC BY-SA 3.0 de,https://creativecommons.org/licenses/by-sa/3.0/de/"
  })
  void allowedLicences(String licence, String url) {
    assertThat(PictureRules.violationsOf(under(licence, url))).isEmpty();
  }

  @ParameterizedTest
  @CsvSource({
    "'',",
    "CC BY-NC 4.0,https://creativecommons.org/licenses/by-nc/4.0",
    "CC BY-ND 3.0,https://creativecommons.org/licenses/by-nd/3.0",
    "GFDL,https://www.gnu.org/licenses/fdl.html",
    "CC BY 4.0,",
    "Copyrighted free use,"
  })
  void licencesThatAreNotAllowed(String licence, String url) {
    assertThat(PictureRules.violationsOf(under(licence, url))).isNotEmpty();
  }
}
