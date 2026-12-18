package de.friendsduel.round.musicquiz;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import org.jspecify.annotations.Nullable;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(MusicQuizEffect.MusicSnippetStarted.class),
  @JsonSubTypes.Type(MusicQuizEffect.MusicBuzzed.class),
  @JsonSubTypes.Type(MusicQuizEffect.MusicWrongAnswer.class),
  @JsonSubTypes.Type(MusicQuizEffect.MusicSolved.class),
  @JsonSubTypes.Type(MusicQuizEffect.MusicUnsolved.class),
  @JsonSubTypes.Type(MusicQuizEffect.MusicAnswerAccepted.class)
})
public sealed interface MusicQuizEffect {

  /** The signal to start the snippet that every device loaded during the lead-in. */
  @JsonTypeName("snippetStarted")
  record MusicSnippetStarted(int songNumber, int stage, String snippetUrl)
      implements MusicQuizEffect {}

  @JsonTypeName("buzzed")
  record MusicBuzzed(String player) implements MusicQuizEffect {}

  @JsonTypeName("wrongAnswer")
  record MusicWrongAnswer(String player, Team team, @Nullable String text)
      implements MusicQuizEffect {}

  @JsonTypeName("solved")
  record MusicSolved(String player, Team team, int points) implements MusicQuizEffect {}

  @JsonTypeName("unsolved")
  record MusicUnsolved() implements MusicQuizEffect {}

  @JsonTypeName("answerAccepted")
  record MusicAnswerAccepted(String player, Team team, int points) implements MusicQuizEffect {}
}
