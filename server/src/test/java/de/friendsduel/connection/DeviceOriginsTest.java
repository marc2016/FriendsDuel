package de.friendsduel.connection;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.UnknownHostException;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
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
    var origins = new DeviceOrigins("web", 0, name -> new InetAddress[] {webResolvesTo.get()});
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
            0,
            name -> {
              throw new UnknownHostException(name);
            });

    assertThat(origins.of(connectionForwardingFrom(web))).isEqualTo("172.20.0.3");
  }

  @Test
  void withAProxyInFrontTheAddressBeforeTheOneOfThatProxyCounts() throws Exception {
    InetAddress web = InetAddress.getByName("172.20.0.3");
    var origins = new DeviceOrigins("web", 1, name -> new InetAddress[] {web});

    assertThat(origins.of(connectionForwarding("192.0.2.66, " + DEVICE + ", 172.20.0.1", web)))
        .isEqualTo(DEVICE);
    assertThat(origins.of(connectionForwarding(DEVICE, web))).isEqualTo(DEVICE);
  }

  @Test
  @ExtendWith(OutputCaptureExtension.class)
  void aProxyInFrontThatIsNotConfiguredIsWarnedAboutOnce(CapturedOutput log) throws Exception {
    InetAddress web = InetAddress.getByName("172.20.0.3");
    var origins = new DeviceOrigins("web", 0, name -> new InetAddress[] {web});

    origins.of(connectionForwarding(DEVICE + ", 172.20.0.1", web));
    origins.of(connectionForwarding(DEVICE + ", 172.20.0.1", web));

    assertThat(log.getOut()).containsOnlyOnce("FRIENDSDUEL_PROXIES_IN_FRONT");
  }

  @Test
  void theAddressesOfOneIpv6NetworkCountAsOne() throws Exception {
    InetAddress web = InetAddress.getByName("172.20.0.3");
    var origins = new DeviceOrigins("web", 0, name -> new InetAddress[] {web});

    String device = origins.of(connectionForwarding("2001:db8:1:2::1", web));

    assertThat(origins.of(connectionForwarding("2001:DB8:1:2:ffff::9", web))).isEqualTo(device);
    assertThat(origins.of(connectionForwarding("2001:db8:1:3::1", web))).isNotEqualTo(device);
    assertThat(origins.of(connectionForwarding("::ffff:" + DEVICE, web))).isEqualTo(DEVICE);
  }

  private static WebSocketSession connectionForwardingFrom(InetAddress peer) {
    return connectionForwarding(DEVICE, peer);
  }

  private static WebSocketSession connectionForwarding(String addresses, InetAddress peer) {
    WebSocketSession connection = mock(WebSocketSession.class);
    var headers = new HttpHeaders();
    headers.add("X-Forwarded-For", addresses);
    when(connection.getHandshakeHeaders()).thenReturn(headers);
    when(connection.getRemoteAddress()).thenReturn(new InetSocketAddress(peer, 50_000));
    return connection;
  }
}
