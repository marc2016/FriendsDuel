package de.friendsduel.round.museumnight;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import java.util.List;

/** The movements in the museum, twenty times a second, and its show moments. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(MuseumNightEffect.MuseumSeen.class),
  @JsonSubTypes.Type(MuseumNightEffect.SneakersMoved.class),
  @JsonSubTypes.Type(MuseumNightEffect.AlarmRaised.class),
  @JsonSubTypes.Type(MuseumNightEffect.SneakerCaught.class),
  @JsonSubTypes.Type(MuseumNightEffect.PicturesOut.class),
  @JsonSubTypes.Type(MuseumNightEffect.PowerCut.class)
})
public sealed interface MuseumNightEffect {

  /**
   * What everybody may see.
   *
   * @param time the moment of the tick in milliseconds, on the time line of the round
   * @param figures the guards and the sneakers in the light
   */
  @JsonTypeName("museumSeen")
  record MuseumSeen(long time, List<MuseumFigure> figures, List<MuseumCamera> cameras)
      implements MuseumNightEffect {}

  /** Where all sneakers are, only for their own team. */
  @JsonTypeName("sneakersMoved")
  record SneakersMoved(long time, List<MuseumFigure> figures) implements MuseumNightEffect {}

  /** A sneaker is in the picture of a camera at this place. */
  @JsonTypeName("alarmRaised")
  record AlarmRaised(String by, String room, int x, int y) implements MuseumNightEffect {}

  @JsonTypeName("sneakerCaught")
  record SneakerCaught(String player, String by) implements MuseumNightEffect {}

  @JsonTypeName("picturesOut")
  record PicturesOut(String player, int pictures) implements MuseumNightEffect {}

  @JsonTypeName("powerCut")
  record PowerCut(String by) implements MuseumNightEffect {}
}
