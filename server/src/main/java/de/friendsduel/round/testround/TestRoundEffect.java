package de.friendsduel.round.testround;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes(@JsonSubTypes.Type(TestRoundEffect.Buzzed.class))
public sealed interface TestRoundEffect {

  @JsonTypeName("buzzed")
  record Buzzed(String player) implements TestRoundEffect {}
}
