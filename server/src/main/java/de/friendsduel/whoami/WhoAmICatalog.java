package de.friendsduel.whoami;

import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface WhoAmICatalog {

  List<WhoAmIPack> packs();

  List<WhoAmIPack> allPacks();

  List<WhoAmITerm> pick(Optional<String> pack, int count, Set<String> excluded);

  void markPlayed(String termId);
}
