package de.friendsduel.round.whoami;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.TimeLimit;
import java.util.LinkedHashMap;
import java.util.Map;
import org.jspecify.annotations.Nullable;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(WhoAmIPhase.Asking.class),
  @JsonSubTypes.Type(WhoAmIPhase.Voting.class),
  @JsonSubTypes.Type(WhoAmIPhase.Revealing.class),
  @JsonSubTypes.Type(WhoAmIPhase.Over.class)
})
sealed interface WhoAmIPhase {

  @JsonTypeName("asking")
  record Asking(Nickname player, TimeLimit timeLimit) implements WhoAmIPhase {}

  @JsonTypeName("voting")
  record Voting(
      Nickname player,
      WhoAmIKind kind,
      @Nullable String text,
      Map<String, WhoAmIVote> votes,
      TimeLimit timeLimit)
      implements WhoAmIPhase {

    Voting with(Nickname voter, WhoAmIVote vote) {
      Map<String, WhoAmIVote> withVote = new LinkedHashMap<>(votes);
      withVote.put(voter.value(), vote);
      return new Voting(player, kind, text, withVote, timeLimit);
    }

    Voting without(Nickname voter) {
      Map<String, WhoAmIVote> withoutVote = new LinkedHashMap<>(votes);
      withoutVote.remove(voter.value());
      return new Voting(player, kind, text, withoutVote, timeLimit);
    }
  }

  @JsonTypeName("revealing")
  record Revealing(TimeLimit timeLimit) implements WhoAmIPhase {}

  @JsonTypeName("over")
  record Over() implements WhoAmIPhase {}
}
