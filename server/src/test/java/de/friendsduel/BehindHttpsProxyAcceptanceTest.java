package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;

// In operation a reverse proxy ends HTTPS and forwards plain HTTP through the web container, which
// passes the browser's Host header on. The browser sends its https Origin with the handshake.
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class BehindHttpsProxyAcceptanceTest {

  @LocalServerPort private int port;

  @Test
  void browserOnHttpsPageConnectsThroughProxyThatEndsHttps() throws Exception {
    assertThat(handshakeStatus("game.example.de", "https://game.example.de")).contains(" 101 ");
  }

  @Test
  void pageOfAnotherSiteCannotConnect() throws Exception {
    assertThat(handshakeStatus("game.example.de", "https://evil.example.com")).contains(" 403 ");
  }

  private String handshakeStatus(String host, String origin) throws Exception {
    try (var socket = new Socket("localhost", port)) {
      OutputStream out = socket.getOutputStream();
      out.write(
          ("GET /ws HTTP/1.1\r\n"
                  + "Host: "
                  + host
                  + "\r\n"
                  + "Origin: "
                  + origin
                  + "\r\n"
                  + "Upgrade: websocket\r\n"
                  + "Connection: Upgrade\r\n"
                  + "Sec-WebSocket-Version: 13\r\n"
                  + "Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\n"
                  + "X-Forwarded-For: 203.0.113.7\r\n"
                  + "\r\n")
              .getBytes(StandardCharsets.US_ASCII));
      out.flush();
      var in =
          new BufferedReader(
              new InputStreamReader(socket.getInputStream(), StandardCharsets.US_ASCII));
      return in.readLine();
    }
  }
}
