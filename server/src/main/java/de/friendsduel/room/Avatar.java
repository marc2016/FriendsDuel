package de.friendsduel.room;

import com.fasterxml.jackson.annotation.JsonIgnore;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Random;
import java.util.Set;
import java.util.stream.Stream;

public record Avatar(
    AvatarBuild build,
    AvatarSkin skin,
    AvatarHair hair,
    AvatarHairColour hairColour,
    AvatarTop top,
    AvatarColour topColour,
    List<AvatarExtra> extras) {

  private static final int MAX_EXTRAS = 3;

  // The number of extras is checked before any extra is looked at, so an oversized list costs
  // nothing.
  public Avatar {
    if (Stream.of(build, skin, hair, hairColour, top, topColour, extras).anyMatch(Objects::isNull)
        || extras.size() > MAX_EXTRAS
        || extras.stream().anyMatch(Objects::isNull)
        || Set.copyOf(extras).size() < extras.size()
        || extras.containsAll(List.of(AvatarExtra.GLASSES, AvatarExtra.SUNGLASSES))) {
      throw new RejectionException("Diese Figur gibt es so nicht.");
    }
    extras = List.copyOf(extras);
  }

  // String.hashCode and the sequence of a seeded Random are fixed by the Java specification, so a
  // player gets the same figure on every load and after every update of the server.
  public static Avatar fallbackFor(Nickname nickname) {
    var pick = new Random(nickname.value().toLowerCase(Locale.ROOT).hashCode());
    return new Avatar(
        oneOf(AvatarBuild.ofPlayers(), pick),
        oneOf(AvatarSkin.values(), pick),
        oneOf(AvatarHair.values(), pick),
        oneOf(AvatarHairColour.values(), pick),
        oneOf(AvatarTop.values(), pick),
        oneOf(AvatarColour.values(), pick),
        List.of(oneOf(AvatarExtra.values(), pick)));
  }

  /** The figure of every bot: a small robot, drawn by the devices in the colour of its team. */
  public static Avatar robot() {
    return new Avatar(
        AvatarBuild.ROBOT,
        AvatarSkin.values()[0],
        AvatarHair.values()[0],
        AvatarHairColour.values()[0],
        AvatarTop.values()[0],
        AvatarColour.values()[0],
        List.of());
  }

  @JsonIgnore
  public boolean isRobot() {
    return build == AvatarBuild.ROBOT;
  }

  private static <T> T oneOf(T[] parts, Random pick) {
    return parts[pick.nextInt(parts.length)];
  }
}
