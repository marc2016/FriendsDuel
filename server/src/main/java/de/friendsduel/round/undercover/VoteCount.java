package de.friendsduel.round.undercover;

import de.friendsduel.room.Nickname;
import java.util.Collection;
import java.util.Map;
import java.util.stream.Collectors;

/** Whether the spy alone has the most votes. */
final class VoteCount {

  private VoteCount() {}

  static boolean unmasks(Collection<Vote> votes, Nickname spy) {
    Map<Nickname, Long> votesFor =
        votes.stream().collect(Collectors.groupingBy(Vote::suspect, Collectors.counting()));
    long most = votesFor.values().stream().mapToLong(Long::longValue).max().orElse(0);
    if (most == 0) {
      return false;
    }
    var leaders =
        votesFor.entrySet().stream()
            .filter(entry -> entry.getValue() == most)
            .map(Map.Entry::getKey)
            .collect(Collectors.toList());
    return leaders.size() == 1 && leaders.getFirst().equals(spy);
  }
}
