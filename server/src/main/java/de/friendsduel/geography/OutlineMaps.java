package de.friendsduel.geography;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import org.springframework.stereotype.Component;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

/** The maps and flags that come with the server, made by the scripts in {@code scripts/laender}. */
@Component
public class OutlineMaps {

  private static final JsonMapper JSON = JsonMapper.builder().build();

  private final Map<String, OutlineMap> maps = read("maps.json", new TypeReference<>() {});
  private final Map<String, PixelFlag> flags = read("flags.json", new TypeReference<>() {});

  public Optional<OutlineMap> mapOf(String entryId) {
    return Optional.ofNullable(maps.get(entryId));
  }

  public Optional<PixelFlag> flagOf(String entryId) {
    return Optional.ofNullable(flags.get(entryId));
  }

  private static <T> Map<String, T> read(String name, TypeReference<Map<String, T>> type) {
    try (InputStream file = OutlineMaps.class.getResourceAsStream("/countries/" + name)) {
      return Map.copyOf(JSON.readValue(Objects.requireNonNull(file), type));
    } catch (IOException unreadable) {
      throw new UncheckedIOException(unreadable);
    }
  }
}
