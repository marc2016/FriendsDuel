package de.friendsduel.round.whoami;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.whoami.WhoAmITerm;
import java.util.List;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

record WhoAmIPlayer(
    Nickname nickname,
    Team team,
    String term,
    List<String> accepted,
    int questionsUsed,
    List<WhoAmIEntry> history,
    WhoAmIStatus status,
    int points,
    // The id of the term in the catalog; rounds saved before there were reports have none.
    @Nullable String termId) {

  static WhoAmIPlayer holding(Nickname nickname, Team team, WhoAmITerm term) {
    return new WhoAmIPlayer(
        nickname,
        team,
        term.term(),
        term.accepted(),
        0,
        List.of(),
        WhoAmIStatus.OPEN,
        0,
        term.id());
  }

  WhoAmIPlayer noting(WhoAmIEntry entry) {
    return new WhoAmIPlayer(
        nickname,
        team,
        term,
        accepted,
        questionsUsed,
        Stream.concat(history.stream(), Stream.of(entry)).toList(),
        status,
        points,
        termId);
  }

  WhoAmIPlayer usingAQuestion() {
    return new WhoAmIPlayer(
        nickname, team, term, accepted, questionsUsed + 1, history, status, points, termId);
  }

  WhoAmIPlayer guessing(int scored) {
    return new WhoAmIPlayer(
        nickname,
        team,
        term,
        accepted,
        questionsUsed,
        history,
        WhoAmIStatus.GUESSED,
        scored,
        termId);
  }

  WhoAmIPlayer out() {
    return new WhoAmIPlayer(
        nickname, team, term, accepted, questionsUsed, history, WhoAmIStatus.OUT, 0, termId);
  }
}
