package de.friendsduel.connection;

import de.friendsduel.content.ContentLibrary;
import de.friendsduel.content.ContentLibrary.BrokenRulesException;
import de.friendsduel.content.ContentLibrary.Entry;
import de.friendsduel.content.ContentLibrary.Results;
import de.friendsduel.content.ContentState;
import de.friendsduel.protocol.ContentCatalogView;
import de.friendsduel.protocol.ContentCatalogs;
import de.friendsduel.protocol.ContentEntryShown;
import de.friendsduel.protocol.ContentEntryView;
import de.friendsduel.protocol.ContentNotSaved;
import de.friendsduel.protocol.ContentPackView;
import de.friendsduel.protocol.ContentResults;
import de.friendsduel.protocol.ContentSaved;
import de.friendsduel.protocol.ContentSummaryView;
import de.friendsduel.protocol.SaveContentEntry;
import de.friendsduel.protocol.SearchContent;
import de.friendsduel.protocol.ServerMessage;
import de.friendsduel.protocol.SwitchContentEntry;
import de.friendsduel.round.RoundTypes;
import de.friendsduel.siteadmin.AdminLog;
import de.friendsduel.siteadmin.SiteAdmin;
import java.util.Objects;
import org.springframework.stereotype.Component;

/** Answers the site admin who looks after the content of the games. */
@Component
class ContentDesk {

  private static final int MOST_SHOWN = 1_000;

  private final ContentLibrary library;
  private final RoundTypes roundTypes;
  private final AdminLog adminLog;

  ContentDesk(ContentLibrary library, RoundTypes roundTypes, AdminLog adminLog) {
    this.library = library;
    this.roundTypes = roundTypes;
    this.adminLog = adminLog;
  }

  ContentCatalogs catalogs() {
    return new ContentCatalogs(
        library.catalogs().stream()
            .map(catalog ->
                new ContentCatalogView(
                    catalog.game(),
                    nameOf(catalog.game()),
                    catalog.extendable(),
                    catalog.packs().stream()
                        .map(pack -> new ContentPackView(pack.id(), pack.name()))
                        .toList(),
                    catalog.fields()))
            .toList());
  }

  ContentResults search(SearchContent asked) {
    Results results =
        library.search(
            new ContentLibrary.Search(
                Objects.requireNonNullElse(asked.text(), ""),
                asked.game(),
                asked.pack(),
                Objects.requireNonNullElse(asked.state(), ContentState.ALL)),
            Math.clamp(asked.limit(), 1, MOST_SHOWN));
    return new ContentResults(
        results.found(),
        results.entries().stream()
            .map(entry ->
                new ContentSummaryView(
                    entry.game(),
                    entry.id(),
                    entry.pack(),
                    entry.title(),
                    entry.enabled(),
                    entry.problems()))
            .toList());
  }

  ContentEntryShown open(String game, String entry) {
    return new ContentEntryShown(viewOf(library.entry(game, entry)));
  }

  ContentSaved switchEntry(SiteAdmin admin, SwitchContentEntry asked) {
    Entry switched = library.switchEntry(asked.game(), asked.entry(), asked.enabled());
    log(admin, switched, switched.enabled() ? "eingeschaltet" : "ausgeschaltet");
    return new ContentSaved(viewOf(switched));
  }

  ServerMessage save(SiteAdmin admin, SaveContentEntry asked) {
    try {
      boolean isNew = asked.entry() == null;
      Entry saved =
          isNew
              ? library.add(asked.game(), asked.pack(), asked.content())
              : library.correct(
                  asked.game(),
                  asked.entry(),
                  Objects.requireNonNullElse(asked.version(), ""),
                  asked.pack(),
                  asked.content());
      log(admin, saved, isNew ? "ergänzt" : "korrigiert");
      return new ContentSaved(viewOf(saved));
    } catch (BrokenRulesException broken) {
      return new ContentNotSaved(broken.problems());
    }
  }

  private void log(SiteAdmin admin, Entry entry, String whatWasDone) {
    adminLog.add(
        admin,
        "Inhalt %s: %s, „%s“ (%s)"
            .formatted(whatWasDone, nameOf(entry.game()), entry.title(), entry.id()));
  }

  private String nameOf(String game) {
    return roundTypes.roundType(game).name();
  }

  private static ContentEntryView viewOf(Entry entry) {
    return new ContentEntryView(
        entry.game(),
        entry.id(),
        entry.pack(),
        entry.enabled(),
        entry.version(),
        entry.content(),
        entry.problems());
  }
}
