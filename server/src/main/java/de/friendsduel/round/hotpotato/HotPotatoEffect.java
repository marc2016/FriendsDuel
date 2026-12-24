package de.friendsduel.round.hotpotato;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;

/** Show moments of the hot potato. None of them tells when the potato pops. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(HotPotatoEffect.PotatoThrown.class),
  @JsonSubTypes.Type(HotPotatoEffect.PotatoJumped.class),
  @JsonSubTypes.Type(HotPotatoEffect.PotatoPopped.class)
})
public sealed interface HotPotatoEffect {

  @JsonTypeName("thrown")
  record PotatoThrown(String from, String to) implements HotPotatoEffect {}

  /** The potato left its holder on its own: held too long, or the holder was removed. */
  @JsonTypeName("jumped")
  record PotatoJumped(String from, String to) implements HotPotatoEffect {}

  /**
   * @param team the team of the holder
   * @param points the points the other team gets
   */
  @JsonTypeName("popped")
  record PotatoPopped(String holder, Team team, int points) implements HotPotatoEffect {}
}
