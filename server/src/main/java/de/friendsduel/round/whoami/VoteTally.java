package de.friendsduel.round.whoami;

import java.util.Collection;
import java.util.Map;

record VoteTally(WhoAmIAnswer answer, WhoAmICounts counts) {

  static VoteTally of(Collection<WhoAmIVote> votes) {
    WhoAmICounts counts =
        new WhoAmICounts(
            count(votes, WhoAmIVote.YES),
            count(votes, WhoAmIVote.NO),
            count(votes, WhoAmIVote.DONT_KNOW));
    return new VoteTally(majorityOf(counts), counts);
  }

  private static int count(Collection<WhoAmIVote> votes, WhoAmIVote wanted) {
    return (int) votes.stream().filter(vote -> vote == wanted).count();
  }

  private static WhoAmIAnswer majorityOf(WhoAmICounts counts) {
    Map<WhoAmIAnswer, Integer> byAnswer =
        Map.of(
            WhoAmIAnswer.YES, counts.yes(),
            WhoAmIAnswer.NO, counts.no(),
            WhoAmIAnswer.DONT_KNOW, counts.dontKnow());
    int most = byAnswer.values().stream().mapToInt(Integer::intValue).max().orElseThrow();
    var leading = byAnswer.entrySet().stream().filter(entry -> entry.getValue() == most).toList();
    return leading.size() == 1 ? leading.getFirst().getKey() : WhoAmIAnswer.UNCLEAR;
  }
}
