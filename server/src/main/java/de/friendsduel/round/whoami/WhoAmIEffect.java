package de.friendsduel.round.whoami;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import org.jspecify.annotations.Nullable;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(WhoAmIEffect.WhoAmIAsked.class),
  @JsonSubTypes.Type(WhoAmIEffect.WhoAmIVoted.class),
  @JsonSubTypes.Type(WhoAmIEffect.WhoAmIAnswered.class),
  @JsonSubTypes.Type(WhoAmIEffect.WhoAmIGuessed.class),
  @JsonSubTypes.Type(WhoAmIEffect.WhoAmIMissed.class),
  @JsonSubTypes.Type(WhoAmIEffect.WhoAmIRevealed.class)
})
public sealed interface WhoAmIEffect {

  @JsonTypeName("asked")
  record WhoAmIAsked(String player, WhoAmIKind kind, @Nullable String text)
      implements WhoAmIEffect {}

  @JsonTypeName("voted")
  record WhoAmIVoted(String player) implements WhoAmIEffect {}

  @JsonTypeName("answered")
  record WhoAmIAnswered(String player, WhoAmIAnswer answer) implements WhoAmIEffect {}

  @JsonTypeName("guessed")
  record WhoAmIGuessed(String player, String term, int points) implements WhoAmIEffect {}

  @JsonTypeName("missed")
  record WhoAmIMissed(String player, String guess, boolean out) implements WhoAmIEffect {}

  @JsonTypeName("revealed")
  record WhoAmIRevealed() implements WhoAmIEffect {}
}
