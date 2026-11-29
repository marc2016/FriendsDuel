package de.friendsduel.connection;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.UnknownHostException;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.web.socket.WebSocketSession;

class DeviceOriginsTest {

  private static final String DEVICE = "203.0.113.20";

  @Test
  void aRecreatedWebContainerIsTrustedAtItsNewAddressAtOnceAndNoLongerAtItsOldOne()
      throws Exception {
    InetAddress oldWeb = InetAddress.getByName("172.20.0.3");
    InetAddress newWeb = InetAddress.getByName("172.20.0.5");
    var webResolvesTo = new AtomicReference<>(oldWeb);
    var origins = new DeviceOrigins("web", name -> new InetAddress[] {webResolvesTo.get()});
    assertThat(origins.of(connectionForwardingFrom(oldWeb))).isEqualTo(DEVICE);

    webResolvesTo.set(newWeb);

    assertThat(origins.of(connectionForwardingFrom(newWeb))).isEqualTo(DEVICE);
    assertThat(origins.of(connectionForwardingFrom(oldWeb))).isEqualTo("172.20.0.3");
  }

  @Test
  void whileTheNameOfTheTrustedProxyCannotBeResolvedTheAddressOfTheConnectionCounts()
      throws Exception {
    InetAddress web = InetAddress.getByName("172.20.0.3");
    var origins =
        new DeviceOrigins(
            "web",
            name -> {
              throw new UnknownHostException(name);
            });

    assertThat(origins.of(connectionForwardingFrom(web))).isEqualTo("172.20.0.3");
  }

  private static WebSocketSession connectionForwardingFrom(InetAddress peer) {
    WebSocketSession connection = mock(WebSocketSession.class);
    var headers = new HttpHeaders();
    headers.add("X-Forwarded-For", DEVICE);
    when(connection.getHandshakeHeaders()).thenReturn(headers);
    when(connection.getRemoteAddress()).thenReturn(new InetSocketAddress(peer, 50_000));
    return connection;
  }
}
