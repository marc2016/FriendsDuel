package de.friendsduel.round.musicquiz.deezer;

import de.friendsduel.music.Song;
import de.friendsduel.round.posterround.TitleMatcher;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Chooses the meant recording among the hits of a Deezer search: same artist, same title, and no
 * live, remix, karaoke or cover version unless the song itself is one.
 */
final class TrackSearch {

  private static final Pattern OTHER_VERSION =
      Pattern.compile(
          "\\b(live|remix|mix|karaoke|cover|instrumental|acoustic|akustik|re-?recorded"
              + "|tribute|made famous|in the style|sped up|slowed|unplugged|demo|session"
              + "|extended|club|dub|orchestral|symphonic|piano|reprise|rehearsal|christmas"
              + "|edition|variation|kinderversion|version)\\b",
          Pattern.CASE_INSENSITIVE);
  private static final Pattern RADIO_VERSION =
      Pattern.compile("\\bradio[- ]?(mix|edit|version)\\b", Pattern.CASE_INSENSITIVE);
  private static final Pattern ADDITION =
      Pattern.compile("\\(([^)]*)\\)|\\[([^\\]]*)\\]|\\s[-–]\\s+(.*)$");
  private static final Pattern GUESTS =
      Pattern.compile("(feat\\.?|ft\\.|with|from|theme from|aus)\\b", Pattern.CASE_INSENSITIVE);
  private static final Pattern PLAIN_VERSION =
      Pattern.compile(
          "^[\\s(\\[-]*((\\d{4} )?remaster(ed)?( \\d{4})?( version)?|original( version)?( \\d{4})?"
              + "|single( version)?|radio (edit|mix|version)|album version|mono|stereo)[\\s)\\]]*$",
          Pattern.CASE_INSENSITIVE);
  private static final Pattern ARTIST_PARTS =
      Pattern.compile(
          "\\s*(?:&|,|\\band\\b|\\bund\\b|\\bfeat\\.?|\\bft\\.|\\bwith\\b|\\bx\\b)\\s*",
          Pattern.CASE_INSENSITIVE);
  private static final Pattern ACCENTS = Pattern.compile("\\p{M}");
  private static final Pattern NOT_LETTER_OR_DIGIT = Pattern.compile("[^a-z0-9]+");

  private TrackSearch() {}

  static List<String> queriesFor(Song song) {
    var queries = new ArrayList<String>();
    if (!song.deezerSearch().isBlank()) {
      queries.add(song.deezerSearch());
    }
    queries.add(song.artist() + " " + song.title());
    return queries;
  }

  /**
   * The meant recording among the hits of all queries: the original without any version first, then
   * a remaster or single version, then any other version that is no live, remix or cover.
   */
  static Optional<DeezerTrack> meantAmong(List<DeezerClient.SearchHit> hits, Song song) {
    return hits.stream()
        .filter(hit -> isSameArtist(hit.track().artist(), song))
        .filter(hit -> isSameTitle(hit, song))
        .filter(hit -> !isOtherVersion(hit, song))
        .min(Comparator.comparingInt(hit -> rank(hit, song)))
        .map(DeezerClient.SearchHit::track);
  }

  private static int rank(DeezerClient.SearchHit hit, Song song) {
    List<String> additions = additionsOf(hit, song);
    if (additions.isEmpty()) {
      return 0;
    }
    boolean plain =
        additions.stream()
            .allMatch(addition ->
                PLAIN_VERSION.matcher(addition).matches() || GUESTS.matcher(addition).lookingAt());
    return plain ? 1 : 2;
  }

  /** What the found title adds in brackets or after a dash that the song's titles do not have. */
  private static List<String> additionsOf(DeezerClient.SearchHit hit, Song song) {
    String known = normal(String.join(" ", song.title(), String.join(" ", song.acceptedTitles())));
    var additions = new ArrayList<String>();
    var parts = ADDITION.matcher(hit.track().title() + " " + hit.titleVersion());
    while (parts.find()) {
      String part =
          parts.group(1) != null
              ? parts.group(1)
              : parts.group(2) != null ? parts.group(2) : parts.group(3);
      String normalPart = normal(part);
      if (!normalPart.isEmpty() && !known.contains(normalPart)) {
        additions.add(part.strip());
      }
    }
    return additions;
  }

  private static boolean isSameArtist(String found, Song song) {
    String foundNormal = normal(found);
    if (foundNormal.isEmpty()) {
      return false;
    }
    return Stream.concat(Stream.of(song.artist()), song.acceptedArtists().stream())
        .flatMap(artist -> Stream.concat(Stream.of(artist), ARTIST_PARTS.splitAsStream(artist)))
        .map(TrackSearch::normal)
        .filter(name -> name.length() >= 2)
        .anyMatch(name -> foundNormal.contains(name) || name.contains(foundNormal));
  }

  private static boolean isSameTitle(DeezerClient.SearchHit hit, Song song) {
    List<String> titles =
        Stream.concat(Stream.of(song.title()), song.acceptedTitles().stream()).toList();
    String found = hit.titleShort().isBlank() ? hit.track().title() : hit.titleShort();
    String foundNormal = normal(found);
    return TitleMatcher.matchesAny(found, titles)
        || titles.stream()
            .map(TrackSearch::normal)
            .anyMatch(title ->
                !title.isEmpty()
                    && (foundNormal.startsWith(title) || title.startsWith(foundNormal)));
  }

  private static boolean isOtherVersion(DeezerClient.SearchHit hit, Song song) {
    String version =
        additionsOf(hit, song).stream()
            .filter(addition -> !PLAIN_VERSION.matcher(addition).matches())
            .map(addition -> RADIO_VERSION.matcher(addition).replaceAll(" "))
            .collect(Collectors.joining(" "));
    return OTHER_VERSION.matcher(version).find() && !OTHER_VERSION.matcher(song.title()).find();
  }

  private static String normal(String text) {
    String lower =
        text.toLowerCase(Locale.ROOT)
            .replace("ä", "ae")
            .replace("ö", "oe")
            .replace("ü", "ue")
            .replace("ß", "ss");
    String plain = ACCENTS.matcher(Normalizer.normalize(lower, Normalizer.Form.NFD)).replaceAll("");
    return NOT_LETTER_OR_DIGIT.matcher(plain).replaceAll("");
  }
}
