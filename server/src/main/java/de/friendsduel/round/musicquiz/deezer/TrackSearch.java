package de.friendsduel.round.musicquiz.deezer;

import de.friendsduel.music.Song;
import de.friendsduel.round.posterround.TitleMatcher;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.regex.Pattern;
import java.util.stream.Stream;

/**
 * Chooses the meant recording among the hits of a Deezer search: same artist, same title, and no
 * live, remix, karaoke or cover version unless the song itself is one.
 */
final class TrackSearch {

  private static final Pattern OTHER_VERSION =
      Pattern.compile(
          "\\b(live|remix|mix|karaoke|cover|instrumental|acoustic|akustik|re-?recorded"
              + "|tribute|made famous|in the style|sped up|slowed)\\b",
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

  static Optional<DeezerTrack> meantAmong(List<DeezerClient.SearchHit> hits, Song song) {
    return hits.stream()
        .filter(hit -> isSameArtist(hit.track().artist(), song))
        .filter(hit -> isSameTitle(hit, song))
        .filter(hit -> !isOtherVersion(hit, song))
        .map(DeezerClient.SearchHit::track)
        .findFirst();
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
    return OTHER_VERSION.matcher(hit.titleVersion()).find()
        && !OTHER_VERSION.matcher(song.title()).find();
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
