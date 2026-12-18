package de.friendsduel.round.musicquiz.deezer;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import tools.jackson.databind.json.JsonMapper;

/** A stand-in for the Deezer API with tracks whose previews are silent MP3s. */
public final class FakeDeezer implements AutoCloseable {

  public record Track(long id, String title, String artist, String version) {}

  private static final JsonMapper JSON = JsonMapper.builder().build();
  public static final byte[] PREVIEW = SilentMp3.tagged(1149, "Fake Song");
  public static final byte[] COVER = {(byte) 0xff, (byte) 0xd8, (byte) 0xff, (byte) 0xd9};

  private final HttpServer server;
  private final Map<Long, Track> tracks = new ConcurrentHashMap<>();
  private final List<String> requests = new CopyOnWriteArrayList<>();
  private volatile boolean failing;

  private FakeDeezer(HttpServer server) {
    this.server = server;
  }

  public static FakeDeezer start() {
    System.setProperty("sun.net.httpserver.nodelay", "true");
    try {
      var server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
      var deezer = new FakeDeezer(server);
      server.createContext("/", deezer::answer);
      server.start();
      return deezer;
    } catch (IOException failed) {
      throw new IllegalStateException(failed);
    }
  }

  public String url() {
    return "http://localhost:" + server.getAddress().getPort();
  }

  public FakeDeezer offering(Track... offered) {
    for (Track track : offered) {
      tracks.put(track.id(), track);
    }
    return this;
  }

  public void fail() {
    failing = true;
  }

  public List<String> requests() {
    return List.copyOf(requests);
  }

  @Override
  public void close() {
    server.stop(0);
  }

  private void answer(HttpExchange exchange) throws IOException {
    String path = exchange.getRequestURI().getPath();
    String query = exchange.getRequestURI().getRawQuery();
    requests.add(
        path + (query == null ? "" : "?" + URLDecoder.decode(query, StandardCharsets.UTF_8)));
    if (failing) {
      send(exchange, 500, "text/plain", new byte[0]);
      return;
    }
    if (path.startsWith("/track/")) {
      Track track = tracks.get(Long.parseLong(path.substring("/track/".length())));
      json(exchange, track == null ? noData() : trackJson(track));
    } else if (path.equals("/search")) {
      String q = URLDecoder.decode(query.substring(2), StandardCharsets.UTF_8).toLowerCase();
      json(
          exchange,
          Map.of(
              "data",
              tracks.values().stream()
                  .filter(track -> q.contains(track.title().toLowerCase()))
                  .map(this::trackJson)
                  .toList()));
    } else if (path.startsWith("/preview/")) {
      send(exchange, 200, "audio/mpeg", PREVIEW);
    } else if (path.startsWith("/cover/")) {
      send(exchange, 200, "image/jpeg", COVER);
    } else {
      send(exchange, 404, "text/plain", new byte[0]);
    }
  }

  private static Map<String, Object> noData() {
    return Map.of("error", Map.of("type", "DataException", "message", "no data", "code", 800));
  }

  private Map<String, Object> trackJson(Track track) {
    return Map.of(
        "id", track.id(),
        "readable", true,
        "title", track.version().isEmpty() ? track.title() : track.title() + " " + track.version(),
        "title_short", track.title(),
        "title_version", track.version(),
        "link", "https://www.deezer.com/track/" + track.id(),
        "preview", url() + "/preview/" + track.id() + ".mp3",
        "artist", Map.of("name", track.artist()),
        "album", Map.of("cover_medium", url() + "/cover/" + track.id() + ".jpg"));
  }

  private static void json(HttpExchange exchange, Object body) throws IOException {
    send(exchange, 200, "application/json", JSON.writeValueAsBytes(body));
  }

  private static void send(HttpExchange exchange, int status, String type, byte[] body)
      throws IOException {
    exchange.getResponseHeaders().set("Content-Type", type);
    exchange.sendResponseHeaders(status, body.length == 0 ? -1 : body.length);
    if (body.length > 0) {
      exchange.getResponseBody().write(body);
    }
    exchange.close();
  }
}
