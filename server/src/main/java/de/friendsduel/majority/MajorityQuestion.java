package de.friendsduel.majority;

import java.util.List;

public record MajorityQuestion(
    String id, String pack, String question, String difficulty, List<LikelyAnswer> likelyAnswers) {

  public MajorityQuestion {
    likelyAnswers = List.copyOf(likelyAnswers);
  }
}
