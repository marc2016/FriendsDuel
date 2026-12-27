package de.friendsduel.round.cardgolf;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;

/** The holes that come with the game: F fairway, R rough, B bunker, G green, S tee, H cup. */
final class Courses {

  static final List<Course> ALL =
      List.of(
          Course.drawn(
              3,
              "RRRRGGGRR",
              "RRBGGHGRR",
              "RRBGGGGRR",
              "RRFFFGBRR",
              "RFFFFRBRR",
              "RFFBFRRRR",
              "RFFBBFRRR",
              "RRFFFFFRR",
              "RRRFFFFRR",
              "RRRRFFFRR",
              "RRRRRSFRR"),
          Course.drawn(
              3,
              "RRRGGGRRR",
              "RRBGHGBRR",
              "RRBGGGBRR",
              "RRRFFFRRR",
              "RRRFFFRRR",
              "RRFFFFFRR",
              "RRFFBFFRR",
              "RRFFBFFRR",
              "RRRFFFRRR",
              "RRRFFFRRR",
              "RRRFSFRRR"),
          Course.drawn(
              3,
              "RRRRRRRRR",
              "RGGGRRRRR",
              "RGHGBRRRR",
              "RGGGBRRRR",
              "RBBFFFRRR",
              "RRRFFFFRR",
              "RRRRFFFFR",
              "RRRRRFFFR",
              "RRRRRFFFR",
              "RRRRRFFFR",
              "RRRRRRSFR"),
          Course.drawn(
              3,
              "RRRRRRRRR",
              "RRBBBBRRR",
              "RRGGGGBRR",
              "RRGHGGFRR",
              "RRGGGFFFR",
              "RRRBBRFFR",
              "RRRRRRFFR",
              "RRRFFFFFR",
              "RFFFFFRRR",
              "RFFFRRRRR",
              "RFSFRRRRR"),
          Course.drawn(
              3,
              "RRRBBBRRR",
              "RRBGGGBRR",
              "RRFGHGFRR",
              "RRFGGGFRR",
              "RRRBBBRRR",
              "RRRRFRRRR",
              "RRRRFRRRR",
              "RRRFFFRRR",
              "RRRFFFRRR",
              "RRRFSFRRR",
              "RRRRRRRRR"),
          Course.drawn(
              3,
              "GGGRRRRRR",
              "GHGFFFRRR",
              "GGGFFFFRR",
              "RBBRRFFFR",
              "RRRRRRFFR",
              "RRRRBBFFR",
              "RRRFFFFFR",
              "RRFFFFFRR",
              "RRFFRRRRR",
              "RRFFFFFFR",
              "RRRRFFFSR"),
          Course.drawn(
              3,
              "RRRRRBGGG",
              "RRRRFBGHG",
              "RRRFFFGGG",
              "RRFFFFFBB",
              "RFFFBBRRR",
              "RFFBBRRRR",
              "RFFFRRRRR",
              "RFFFFRRRR",
              "RRFFFRRRR",
              "RRRFFRRRR",
              "RRRFSRRRR"),
          Course.drawn(
              3,
              "RRRGGGRRR",
              "RRGGGGGRR",
              "RRGGHGGRR",
              "RBGGGGGBR",
              "RBBGGGBBR",
              "RRBBFBBRR",
              "RRRRFRRRR",
              "RRRFFFRRR",
              "RRRFFFRRR",
              "RRRFFFRRR",
              "RRRRSRRRR"),
          Course.drawn(
              4,
              "RRRRRRRRR",
              "RRGGGRRRR",
              "RBGHGFFRR",
              "RBGGGFFFR",
              "RRFFBBFFR",
              "RFFRBBRFF",
              "RFFRRRRFF",
              "RFFFRRFFF",
              "RRFFFFFFR",
              "RRRFFFFRR",
              "RRRRSFRRR"),
          Course.drawn(
              3,
              "RRRRRRRRR",
              "RRRRRRRRR",
              "RRRRRGGGR",
              "RRRBBGHGR",
              "RRRFFGGGR",
              "RRFFFFBBR",
              "RRFFFRRRR",
              "RFFFBRRRR",
              "RFFFBRRRR",
              "RRSFRRRRR",
              "RRRRRRRRR"),
          Course.drawn(
              4,
              "RRGGGGRRR",
              "RRGHGGRRR",
              "RRGGGGRRR",
              "RRBBFFRRR",
              "RRRFFFRRR",
              "BBBBFBBBB",
              "BBBBFBBBB",
              "RRRFFFRRR",
              "RRFFFFRRR",
              "RRFFFRRRR",
              "RRRFSRRRR"),
          Course.drawn(
              3,
              "RRRRRRRRR",
              "RRRRFGGGR",
              "RRFFFGHGR",
              "RFFFRGGGR",
              "RFFRRBBBR",
              "RFFRFFFRR",
              "RFFFFBFFR",
              "RRFFRRFFR",
              "RRRRRRFFR",
              "RRRFFFFFR",
              "RRRFSFFRR"));

  private Courses() {}

  /** Different holes in a random order, about half of them mirrored. */
  static List<Course> pick(int count, long seed) {
    Random random = new Random(seed);
    List<Course> shuffled = new ArrayList<>(ALL);
    Collections.shuffle(shuffled, random);
    return shuffled.stream()
        .limit(count)
        .map(course -> random.nextBoolean() ? course.mirrored() : course)
        .toList();
  }
}
