package de.friendsduel.round.whoami;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class VoteTallyTest {

  @Test
  void threeVotesYesAnswerYesWithThreeVotes() {
    VoteTally tally = VoteTally.of(List.of(WhoAmIVote.YES, WhoAmIVote.YES, WhoAmIVote.YES));

    assertThat(tally).isEqualTo(new VoteTally(WhoAmIAnswer.YES, new WhoAmICounts(3, 0, 0)));
  }

  @Test
  void twoVotesNoAnswerNoWithTwoVotes() {
    VoteTally tally = VoteTally.of(List.of(WhoAmIVote.NO, WhoAmIVote.NO));

    assertThat(tally).isEqualTo(new VoteTally(WhoAmIAnswer.NO, new WhoAmICounts(0, 2, 0)));
  }

  @Test
  void mostlyDontKnowAnswersDontKnow() {
    VoteTally tally =
        VoteTally.of(List.of(WhoAmIVote.DONT_KNOW, WhoAmIVote.DONT_KNOW, WhoAmIVote.NO));

    assertThat(tally).isEqualTo(new VoteTally(WhoAmIAnswer.DONT_KNOW, new WhoAmICounts(0, 1, 2)));
  }

  @Test
  void oneVoteEachForYesNoAndDontKnowIsUnclear() {
    VoteTally tally = VoteTally.of(List.of(WhoAmIVote.YES, WhoAmIVote.NO, WhoAmIVote.DONT_KNOW));

    assertThat(tally).isEqualTo(new VoteTally(WhoAmIAnswer.UNCLEAR, new WhoAmICounts(1, 1, 1)));
  }

  @Test
  void withoutAnyVoteTheAnswerIsUnclear() {
    VoteTally tally = VoteTally.of(List.of());

    assertThat(tally).isEqualTo(new VoteTally(WhoAmIAnswer.UNCLEAR, new WhoAmICounts(0, 0, 0)));
  }
}
