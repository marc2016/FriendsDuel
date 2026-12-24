package de.friendsduel.round.hideandseek;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.walking.WorldPlace;
import java.util.List;
import org.jspecify.annotations.Nullable;

/** The movements of hide-and-seek, twenty times a second, and its show moments. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(HideAndSeekEffect.LitWalks.class),
  @JsonSubTypes.Type(HideAndSeekEffect.HiddenWalks.class),
  @JsonSubTypes.Type(HideAndSeekEffect.Giggled.class),
  @JsonSubTypes.Type(HideAndSeekEffect.HiderCaught.class),
  @JsonSubTypes.Type(HideAndSeekEffect.NobodyCaught.class)
})
public sealed interface HideAndSeekEffect {

  /**
   * What everybody may see while the seekers are on their way.
   *
   * @param time the moment of the tick in milliseconds, on the time line of the round
   * @param things the things and costumes in the light
   * @param rustles where a hider runs without a costume
   */
  @JsonTypeName("litWalks")
  record LitWalks(
      long time, List<HideAndSeekFigure> figures, List<Thing> things, List<WorldPlace> rustles)
      implements HideAndSeekEffect {}

  /** Where the hiders are, only for their own team. */
  @JsonTypeName("hiddenWalks")
  record HiddenWalks(long time, List<HideAndSeekFigure> figures) implements HideAndSeekEffect {}

  @JsonTypeName("giggled")
  record Giggled(List<WorldPlace> places) implements HideAndSeekEffect {}

  /**
   * @param costume what the hider was dressed as
   */
  @JsonTypeName("hiderCaught")
  record HiderCaught(String player, String by, @Nullable Costume costume)
      implements HideAndSeekEffect {}

  @JsonTypeName("nobodyCaught")
  record NobodyCaught(String by) implements HideAndSeekEffect {}
}
