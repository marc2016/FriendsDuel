package de.friendsduel.round.islandduel;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;

/**
 * One field of the island.
 *
 * @param x of its middle, in half widths of a field
 * @param y of its middle, in quarters of the height of a field
 * @param number the side of a die with which it yields
 */
public record IslandField(int x, int y, IslandResource resource, int number) {

  /** So often the resources are dealt anew until hardly any equal ones touch. */
  private static final int TRIES = 500;

  /** So often two numbers try to change places, enough to leave nothing of the first order. */
  private static final int SWAPS = 500;

  /** Deals resources and numbers as evenly as the island allows. */
  static List<IslandField> dealt(Random random) {
    int count = IslandMap.FIELDS.size();
    List<IslandResource> resources = new ArrayList<>();
    List<Integer> numbers = new ArrayList<>();
    for (int field = 0; field < count; field += 1) {
      resources.add(IslandResource.values()[field % IslandResource.values().length]);
      numbers.add(1 + field % IslandRules.SIDES);
    }
    // Counted up in rows, equal numbers never touch. Hardly any random order has that property, so
    // the numbers are mixed by swaps that keep it.
    for (int swap = 0; swap < SWAPS; swap += 1) {
      int one = random.nextInt(count);
      int other = random.nextInt(count);
      Collections.swap(numbers, one, other);
      if (countTouching(numbers) > 0) {
        Collections.swap(numbers, one, other);
      }
    }
    int fewest = Integer.MAX_VALUE;
    List<IslandResource> best = resources;
    for (int tries = 0; tries < TRIES && fewest > 2; tries += 1) {
      Collections.shuffle(resources, random);
      int touching = countTouching(resources);
      if (touching < fewest) {
        fewest = touching;
        best = List.copyOf(resources);
      }
    }
    List<IslandField> fields = new ArrayList<>();
    for (int field = 0; field < count; field += 1) {
      IslandMap.Middle middle = IslandMap.FIELDS.get(field);
      fields.add(new IslandField(middle.x(), middle.y(), best.get(field), numbers.get(field)));
    }
    return List.copyOf(fields);
  }

  private static int countTouching(List<?> dealt) {
    int touching = 0;
    for (int field = 0; field < dealt.size(); field += 1) {
      for (int other = field + 1; other < dealt.size(); other += 1) {
        if (dealt.get(field) == dealt.get(other) && IslandMap.touch(field, other)) {
          touching += 1;
        }
      }
    }
    return touching;
  }
}
