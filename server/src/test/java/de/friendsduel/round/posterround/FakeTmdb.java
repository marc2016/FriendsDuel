package de.friendsduel.round.posterround;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import tools.jackson.databind.json.JsonMapper;

public final class FakeTmdb implements AutoCloseable {

  public enum Mode {
    ANSWERING,
    UNREACHABLE,
    REJECTING_THE_KEY,
    FAILING,
    ANSWERING_WITH_AN_EMPTY_BODY,
    ANSWERING_WITHOUT_RESULTS
  }

  public record Movie(int id, String title, String originalTitle, String posterPath) {}

  private static final JsonMapper JSON = JsonMapper.builder().build();

  private final HttpServer server;
  private final Map<String, List<Movie>> moviesBySelection = new ConcurrentHashMap<>();
  private final List<Map<String, String>> discoverQueries = new CopyOnWriteArrayList<>();
  private final List<Map<String, String>> requestHeaders = new CopyOnWriteArrayList<>();
  private volatile Mode mode = Mode.ANSWERING;
  private volatile int pageSize = 20;

  private FakeTmdb(HttpServer server) {
    this.server = server;
  }

  public static FakeTmdb start() {
    // Without it every answer waits for the delayed ACK of the client, about 40 ms each.
    System.setProperty("sun.net.httpserver.nodelay", "true");
    try {
      var server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
      var tmdb = new FakeTmdb(server);
      server.createContext("/3/discover/movie", tmdb::answerDiscover);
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

  public void answerWithPagesOf(int pageSize) {
    this.pageSize = pageSize;
  }

  public void switchTo(Mode mode) {
    this.mode = mode;
  }

  public List<Map<String, String>> discoverQueries() {
    return List.copyOf(discoverQueries);
  }

  public List<Map<String, String>> requestHeaders() {
    return List.copyOf(requestHeaders);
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
        case ANSWERING -> answer(exchange, 200, pageOf(query));
      }
    }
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
