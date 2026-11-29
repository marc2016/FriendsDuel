package de.friendsduel.connection;

import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.UnknownHostException;
import java.util.Arrays;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketSession;

@Component
class DeviceOrigins {

  interface HostResolver {
    InetAddress[] addressesOf(String host) throws UnknownHostException;
  }

  private final String trustedProxy;
  private final HostResolver resolver;

  @Autowired
  DeviceOrigins(@Value("${friendsduel.trusted-proxy:localhost}") String trustedProxy) {
    this(trustedProxy, InetAddress::getAllByName);
  }

  DeviceOrigins(String trustedProxy, HostResolver resolver) {
    this.trustedProxy = trustedProxy;
    this.resolver = resolver;
  }

  // The trusted proxy appends the address of the device it was reached from, so the last
  // forwarded address is the one of the device.
  String of(WebSocketSession session) {
    InetSocketAddress peer = session.getRemoteAddress();
    List<String> forwarded = session.getHandshakeHeaders().getValuesAsList("X-Forwarded-For");
    return forwarded.isEmpty() || !isTrustedProxy(peer.getAddress())
        ? peer.getHostString()
        : forwarded.getLast();
  }

  // Resolved on every check, because the web container gets a new address when it is recreated.
  // The JVM would answer from its own cache for 30 seconds; the server image switches that cache
  // off with sun.net.inetaddr.ttl=0.
  private boolean isTrustedProxy(InetAddress peer) {
    try {
      return Arrays.asList(resolver.addressesOf(trustedProxy)).contains(peer);
    } catch (UnknownHostException unknown) {
      return false;
    }
  }
}
