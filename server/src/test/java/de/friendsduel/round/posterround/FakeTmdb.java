package de.friendsduel.round.posterround;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicInteger;
import javax.imageio.ImageIO;
import org.jspecify.annotations.Nullable;
import tools.jackson.databind.json.JsonMapper;

public final class FakeTmdb implements AutoCloseable {

  public enum Mode {
    ANSWERING,
    UNREACHABLE,
    REJECTING_THE_KEY,
    FAILING,
    ANSWERING_WITH_AN_EMPTY_BODY,
    ANSWERING_WITHOUT_RESULTS,
    ANSWERING_WITH_AN_EMPTY_ENTRY
  }

  public record Movie(int id, String title, String originalTitle, String posterPath) {}

  public record Poster(String path, @Nullable String language, double voteAverage) {}

  public static final String ACCEPTED_KEY = "fake-tmdb-key";

  public static final int POSTER_WIDTH = 300;
  public static final int POSTER_HEIGHT = 450;

  private static final JsonMapper JSON = JsonMapper.builder().build();

  private final HttpServer server;
  private final Map<String, List<Movie>> moviesBySelection = new ConcurrentHashMap<>();
  private final Map<Integer, List<Poster>> postersByMovie = new ConcurrentHashMap<>();
  private final List<Map<String, String>> discoverQueries = new CopyOnWriteArrayList<>();
  private final List<Map<String, String>> imagesQueries = new CopyOnWriteArrayList<>();
  private final List<String> imageRequests = new CopyOnWriteArrayList<>();
  private final Set<String> oversizedPosters = ConcurrentHashMap.newKeySet();
  private final Set<String> unreadablePosters = ConcurrentHashMap.newKeySet();
  private final List<Map<String, String>> requestHeaders = new CopyOnWriteArrayList<>();
  private final Set<String> acceptedKeys = ConcurrentHashMap.newKeySet();
  private final AtomicInteger authenticationRequests = new AtomicInteger();
  private volatile Mode mode = Mode.ANSWERING;
  private volatile boolean imageListsFailing;
  private volatile boolean posterImagesWithheld;
  private volatile int pageSize = 20;

  private FakeTmdb(HttpServer server) {
    this.server = server;
    acceptedKeys.add(ACCEPTED_KEY);
  }

  public static FakeTmdb start() {
    // Without it every answer waits for the delayed ACK of the client, about 40 ms each.
    System.setProperty("sun.net.httpserver.nodelay", "true");
    try {
      var server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
      var tmdb = new FakeTmdb(server);
      server.createContext("/3/authentication", tmdb::answerAuthentication);
      server.createContext("/3/discover/movie", tmdb::answerDiscover);
      server.createContext("/3/movie/", tmdb::answerImages);
      server.createContext("/t/p/w500/", tmdb::answerPosterImage);
      server.start();
      return tmdb;
    } catch (IOException failure) {
      throw new IllegalStateException(failure);
    }
  }

  public String apiUrl() {
    return "http://localhost:" + server.getAddress().getPort() + "/3";
  }

  public String imageUrl() {
    return "http://localhost:" + server.getAddress().getPort() + "/t/p";
  }

  public static Movie movie(int id) {
    return new Movie(id, "Film " + id, "Movie " + id, "/poster-" + id + ".jpg");
  }

  public static List<Movie> movies(int firstId, int count) {
    var movies = new ArrayList<Movie>();
    for (int id = firstId; id < firstId + count; id++) {
      movies.add(movie(id));
    }
    return movies;
  }

  public void offerPopular(List<Movie> movies) {
    moviesBySelection.put("popular", List.copyOf(movies));
  }

  public void offerDecade(int decade, List<Movie> movies) {
    moviesBySelection.put("decade:" + decade, List.copyOf(movies));
  }

  public void offerGenre(int genreId, List<Movie> movies) {
    moviesBySelection.put("genre:" + genreId, List.copyOf(movies));
  }

  public void offerPosters(int movieId, List<Poster> posters) {
    postersByMovie.put(movieId, List.copyOf(posters));
  }

  public void failImageLists() {
    imageListsFailing = true;
  }

  public void withholdPosterImages(boolean withheld) {
    posterImagesWithheld = withheld;
  }

  public void offerOversizedPoster(String path) {
    oversizedPosters.add(path);
  }

  public void offerUnreadablePoster(String path) {
    unreadablePosters.add(path);
  }

  public void answerWithPagesOf(int pageSize) {
    this.pageSize = pageSize;
  }

  public void acceptKey(String key) {
    acceptedKeys.add(key);
  }

  public void switchTo(Mode mode) {
    this.mode = mode;
  }

  public int authenticationRequests() {
    return authenticationRequests.get();
  }

  public List<Map<String, String>> discoverQueries() {
    return List.copyOf(discoverQueries);
  }

  public List<Map<String, String>> imagesQueries() {
    return List.copyOf(imagesQueries);
  }

  public List<String> imageRequests() {
    return List.copyOf(imageRequests);
  }

  public List<Map<String, String>> requestHeaders() {
    return List.copyOf(requestHeaders);
  }

  private void answerAuthentication(HttpExchange exchange) throws IOException {
    try (exchange) {
      authenticationRequests.incrementAndGet();
      requestHeaders.add(headersOf(exchange));
      if (mode == Mode.UNREACHABLE) {
        return;
      }
      if (mode == Mode.FAILING) {
        answer(exchange, 503, Map.of("status_code", 9, "success", false));
        return;
      }
      if (acceptedKeys.contains(keyOf(exchange))) {
        answer(exchange, 200, Map.of("success", true, "status_code", 1));
      } else {
        answer(
            exchange,
            401,
            Map.of("status_code", 7, "status_message", "Invalid API key", "success", false));
      }
    }
  }

  private static String keyOf(HttpExchange exchange) {
    String authorization = exchange.getRequestHeaders().getFirst("Authorization");
    return authorization != null
        ? authorization.substring("Bearer ".length())
        : queryOf(exchange).getOrDefault("api_key", "");
  }

  private void answerDiscover(HttpExchange exchange) throws IOException {
    try (exchange) {
      Map<String, String> query = queryOf(exchange);
      discoverQueries.add(query);
      requestHeaders.add(headersOf(exchange));
      switch (mode) {
        case UNREACHABLE -> {}
        case REJECTING_THE_KEY ->
            answer(
                exchange,
                401,
                Map.of("status_code", 7, "status_message", "Invalid API key", "success", false));
        case FAILING -> answer(exchange, 503, Map.of("status_code", 9, "success", false));
        case ANSWERING_WITH_AN_EMPTY_BODY -> exchange.sendResponseHeaders(200, -1);
        case ANSWERING_WITHOUT_RESULTS -> answer(exchange, 200, Map.of());
        case ANSWERING_WITH_AN_EMPTY_ENTRY ->
            answer(exchange, 200, withAnEmptyEntry(pageOf(query)));
        case ANSWERING -> answer(exchange, 200, pageOf(query));
      }
    }
  }

  private void answerImages(HttpExchange exchange) throws IOException {
    try (exchange) {
      imagesQueries.add(queryOf(exchange));
      if (mode == Mode.UNREACHABLE) {
        return;
      }
      if (imageListsFailing) {
        answer(exchange, 503, Map.of("status_code", 9, "success", false));
        return;
      }
      int movieId = Integer.parseInt(exchange.getRequestURI().getPath().split("/")[3]);
      List<Map<String, Object>> posters =
          postersByMovie.getOrDefault(movieId, List.of()).stream()
              .map(poster -> {
                Map<String, Object> result = new LinkedHashMap<>();
                result.put("file_path", poster.path());
                result.put("iso_639_1", poster.language());
                result.put("vote_average", poster.voteAverage());
                return result;
              })
              .toList();
      answer(exchange, 200, Map.of("id", movieId, "posters", posters));
    }
  }

  private void answerPosterImage(HttpExchange exchange) throws IOException {
    try (exchange) {
      String path = exchange.getRequestURI().getPath();
      imageRequests.add(path);
      if (mode == Mode.UNREACHABLE) {
        return;
      }
      if (posterImagesWithheld) {
        answer(exchange, 404, Map.of("status_code", 34, "success", false));
        return;
      }
      if (unreadablePosters.contains(path.substring("/t/p/w500".length()))) {
        byte[] garbage = "no image".getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().add("Content-Type", "image/jpeg");
        exchange.sendResponseHeaders(200, garbage.length);
        exchange.getResponseBody().write(garbage);
        return;
      }
      byte[] jpeg =
          jpegOf(
              oversizedPosters.contains(path.substring("/t/p/w500".length()))
                  ? noise(2400, 3600, path)
                  : posterFor(path));
      exchange.getResponseHeaders().add("Content-Type", "image/jpeg");
      exchange.sendResponseHeaders(200, jpeg.length);
      exchange.getResponseBody().write(jpeg);
    }
  }

  public static BufferedImage posterFor(String path) {
    return noise(POSTER_WIDTH, POSTER_HEIGHT, path);
  }

  private static BufferedImage noise(int width, int height, String path) {
    var random = new Random(path.hashCode());
    var image = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
    for (int y = 0; y < height; y++) {
      for (int x = 0; x < width; x++) {
        image.setRGB(x, y, random.nextInt(0x1000000));
      }
    }
    return image;
  }

  private static byte[] jpegOf(BufferedImage image) throws IOException {
    var jpeg = new ByteArrayOutputStream();
    ImageIO.write(image, "jpeg", jpeg);
    return jpeg.toByteArray();
  }

  private static Map<String, Object> withAnEmptyEntry(Map<String, Object> page) {
    var results = new ArrayList<@Nullable Object>();
    results.add(null);
    results.addAll((List<?>) page.get("results"));
    var changed = new HashMap<String, @Nullable Object>(page);
    changed.put("results", results);
    return Collections.unmodifiableMap(changed);
  }

  private Map<String, Object> pageOf(Map<String, String> query) {
    List<Movie> movies = moviesBySelection.getOrDefault(selectionOf(query), List.of());
    int page = Integer.parseInt(query.getOrDefault("page", "1"));
    int from = Math.min(movies.size(), (page - 1) * pageSize);
    int to = Math.min(movies.size(), page * pageSize);
    List<Map<String, Object>> results =
        movies.subList(from, to).stream().map(FakeTmdb::resultOf).toList();
    return Map.of(
        "page",
        page,
        "results",
        results,
        "total_pages",
        Math.max(1, (movies.size() + pageSize - 1) / pageSize),
        "total_results",
        movies.size());
  }

  private static Map<String, Object> resultOf(Movie movie) {
    var result = new LinkedHashMap<String, Object>();
    result.put("id", movie.id());
    result.put("title", movie.title());
    result.put("original_title", movie.originalTitle());
    result.put("poster_path", movie.posterPath());
    result.put("adult", false);
    result.put("vote_count", 1000);
    return result;
  }

  private static String selectionOf(Map<String, String> query) {
    if (query.containsKey("with_genres")) {
      return "genre:" + query.get("with_genres");
    }
    if (query.containsKey("primary_release_date.gte")) {
      return "decade:" + query.get("primary_release_date.gte").substring(0, 4);
    }
    return "popular";
  }

  private static void answer(HttpExchange exchange, int status, Object body) throws IOException {
    byte[] bytes = JSON.writeValueAsBytes(body);
    exchange.getResponseHeaders().add("Content-Type", "application/json;charset=utf-8");
    exchange.sendResponseHeaders(status, bytes.length);
    exchange.getResponseBody().write(bytes);
  }

  private static Map<String, String> queryOf(HttpExchange exchange) {
    var query = new LinkedHashMap<String, String>();
    String raw = exchange.getRequestURI().getRawQuery();
    if (raw == null) {
      return query;
    }
    for (String parameter : raw.split("&")) {
      String[] nameAndValue = parameter.split("=", 2);
      query.put(
          URLDecoder.decode(nameAndValue[0], StandardCharsets.UTF_8),
          nameAndValue.length > 1
              ? URLDecoder.decode(nameAndValue[1], StandardCharsets.UTF_8)
              : "");
    }
    return query;
  }

  private static Map<String, String> headersOf(HttpExchange exchange) {
    var headers = new LinkedHashMap<String, String>();
    exchange.getRequestHeaders().forEach((name, values) -> headers.put(name, values.getFirst()));
    return headers;
  }

  @Override
  public void close() {
    server.stop(0);
  }
}
