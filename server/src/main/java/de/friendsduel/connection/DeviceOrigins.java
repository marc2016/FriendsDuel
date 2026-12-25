package de.friendsduel.connection;

import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.UnknownHostException;
import java.util.Arrays;
import java.util.HexFormat;
import java.util.List;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketSession;

@Component
class DeviceOrigins {

  interface HostResolver {
    InetAddress[] addressesOf(String host) throws UnknownHostException;
  }

  private static final Pattern IPV6 = Pattern.compile("[0-9a-fA-F.]*:[0-9a-fA-F:.]*");
  private static final int BYTES_OF_IPV6_NETWORK = 8;

  private final String trustedProxy;
  private final int proxiesInFront;
  private final HostResolver resolver;

  @Autowired
  DeviceOrigins(
      @Value("${friendsduel.trusted-proxy:localhost}") String trustedProxy,
      @Value("${friendsduel.proxies-in-front:0}") int proxiesInFront) {
    this(trustedProxy, proxiesInFront, InetAddress::getAllByName);
  }

  DeviceOrigins(String trustedProxy, int proxiesInFront, HostResolver resolver) {
    if (proxiesInFront < 0) {
      throw new IllegalArgumentException(
          "The number of proxies in front (FRIENDSDUEL_PROXIES_IN_FRONT) must not be negative.");
    }
    this.trustedProxy = trustedProxy;
    this.proxiesInFront = proxiesInFront;
    this.resolver = resolver;
  }

  // Every proxy appends the address it was reached from: the trusted one that of the device or of
  // the proxy in front of it, and so on. Counted from the end, the address of the device therefore
  // follows those of the proxies in front. Whatever stands before it, the device may have made up.
  String of(WebSocketSession session) {
    InetSocketAddress peer = session.getRemoteAddress();
    List<String> forwarded = session.getHandshakeHeaders().getValuesAsList("X-Forwarded-For");
    return networkOf(
        forwarded.isEmpty() || !isTrustedProxy(peer.getAddress())
            ? peer.getHostString()
            : forwarded.get(Math.max(0, forwarded.size() - 1 - proxiesInFront)));
  }

  // A connection to the internet usually comes with a whole /64 network of IPv6 addresses, so
  // these count as one, like the devices behind one IPv4 address.
  private static String networkOf(String address) {
    if (!IPV6.matcher(address).matches()) {
      return address;
    }
    try {
      byte[] bytes = InetAddress.getByName(address).getAddress();
      return bytes.length == BYTES_OF_IPV6_NETWORK * 2
          ? HexFormat.of().formatHex(bytes, 0, BYTES_OF_IPV6_NETWORK)
          : InetAddress.getByAddress(bytes).getHostAddress();
    } catch (UnknownHostException malformed) {
      return address;
    }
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
