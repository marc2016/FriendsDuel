package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.AbstractList;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.Test;

class AvatarTest {

  @Test
  void glassesAndSunglassesTogetherAreNoFigureOfTheKit() {
    assertThatThrownBy(() -> withExtras(AvatarExtra.GLASSES, AvatarExtra.SUNGLASSES))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Diese Figur gibt es so nicht.");
  }

  @Test
  void anExtraTwiceIsNoFigureOfTheKit() {
    assertThatThrownBy(() -> withExtras(AvatarExtra.BEARD, AvatarExtra.BEARD))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Diese Figur gibt es so nicht.");
  }

  @Test
  void aFigureWithoutHairOrHeadwearIsNoFigureOfTheKit() {
    assertThatThrownBy(() ->
            new Avatar(
                AvatarBuild.MEDIUM,
                AvatarSkin.TAN,
                null,
                AvatarHairColour.BROWN,
                AvatarTop.HOODIE,
                AvatarColour.TEAL,
                List.of()))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Diese Figur gibt es so nicht.");
  }

  @Test
  void aFigureWithoutAListOfExtrasIsNoFigureOfTheKit() {
    assertThatThrownBy(() ->
            new Avatar(
                AvatarBuild.MEDIUM,
                AvatarSkin.TAN,
                AvatarHair.AFRO,
                AvatarHairColour.BROWN,
                AvatarTop.HOODIE,
                AvatarColour.TEAL,
                null))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Diese Figur gibt es so nicht.");
  }

  @Test
  void anEmptyEntryAmongTheExtrasIsNoFigureOfTheKit() {
    assertThatThrownBy(() -> withExtras(AvatarExtra.BEARD, null))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Diese Figur gibt es so nicht.");
  }

  @Test
  void theFallbackFigureOfANicknameIsAlwaysTheSameWhateverItsCase() {
    assertThat(Avatar.fallbackFor(new Nickname("Marc")))
        .isEqualTo(Avatar.fallbackFor(new Nickname("marc")));
  }

  @Test
  void differentNicknamesGetDifferentFallbackFigures() {
    assertThat(Avatar.fallbackFor(new Nickname("Marc")))
        .isNotEqualTo(Avatar.fallbackFor(new Nickname("Anna")));
  }

  @Test
  void moreThanThreeExtrasAreNoFigureOfTheKitWithoutLookingAtThem() {
    List<AvatarExtra> fourExtrasNotToBeLookedAt =
        new AbstractList<>() {
          @Override
          public AvatarExtra get(int index) {
            throw new AssertionError("extras beyond the limit were looked at");
          }

          @Override
          public int size() {
            return 4;
          }
        };

    assertThatThrownBy(() ->
            new Avatar(
                AvatarBuild.MEDIUM,
                AvatarSkin.TAN,
                AvatarHair.AFRO,
                AvatarHairColour.BROWN,
                AvatarTop.HOODIE,
                AvatarColour.TEAL,
                fourExtrasNotToBeLookedAt))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Diese Figur gibt es so nicht.");
  }

  private static Avatar withExtras(AvatarExtra... extras) {
    return new Avatar(
        AvatarBuild.MEDIUM,
        AvatarSkin.TAN,
        AvatarHair.AFRO,
        AvatarHairColour.BROWN,
        AvatarTop.HOODIE,
        AvatarColour.TEAL,
        Arrays.asList(extras));
  }
}
