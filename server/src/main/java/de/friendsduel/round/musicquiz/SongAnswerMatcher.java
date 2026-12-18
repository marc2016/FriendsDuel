package de.friendsduel.round.musicquiz;

import de.friendsduel.round.posterround.TitleMatcher;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;
import java.util.stream.Stream;

/** Judges a typed answer against a song, as tolerant as the poster titles plus song additions. */
final class SongAnswerMatcher {

  private static final Pattern BRACKETS = Pattern.compile("\\([^)]*\\)|\\[[^]]*]");
  private static final Pattern VERSION_SUFFIX =
      Pattern.compile(
          " [-–] [^-–]*\\b(remaster(ed)?|radio edit|single version|album version|live|mix|edit"
              + "|version|mono|stereo)\\b.*$",
          Pattern.CASE_INSENSITIVE);
  private static final Pattern FEATURING =
      Pattern.compile("\\s+(feat\\.?|ft\\.|featuring)\\s+.*$", Pattern.CASE_INSENSITIVE);

  private SongAnswerMatcher() {}

  static boolean matches(String typed, QuizSong song, MusicQuizAnswers answers) {
    String cleanTyped = cleaned(typed);
    if (cleanTyped.isBlank()) {
      return false;
    }
    List<String> candidates = new ArrayList<>();
    candidates.add(song.title());
    candidates.addAll(song.acceptedTitles());
    if (answers == MusicQuizAnswers.TITLE_OR_ARTIST) {
      candidates.add(song.artist());
      candidates.addAll(song.acceptedArtists());
    }
    List<String> cleanCandidates =
        candidates.stream()
            .flatMap(candidate -> Stream.of(candidate, cleaned(candidate)))
            .filter(candidate -> !candidate.isBlank())
            .distinct()
            .toList();
    return TitleMatcher.matchesAny(cleanTyped, cleanCandidates)
        || TitleMatcher.matchesAny(typed, cleanCandidates);
  }

  static String cleaned(String text) {
    String withoutBrackets = BRACKETS.matcher(text).replaceAll(" ");
    String withoutVersion = VERSION_SUFFIX.matcher(withoutBrackets).replaceFirst("");
    String withoutFeaturing = FEATURING.matcher(withoutVersion).replaceFirst("");
    return withoutFeaturing.replaceAll("\\s+", " ").strip();
  }
}
