package de.friendsduel.connection;

import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.UnknownHostException;
import java.util.Arrays;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketSession;

@Component
class DeviceOrigins {

  private final String trustedProxy;

  DeviceOrigins(@Value("${friendsduel.trusted-proxy:localhost}") String trustedProxy) {
    this.trustedProxy = trustedProxy;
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

  // Resolved on every check, because the web container gets a new address when it restarts.
  private boolean isTrustedProxy(InetAddress peer) {
    try {
      return Arrays.asList(InetAddress.getAllByName(trustedProxy)).contains(peer);
    } catch (UnknownHostException unknown) {
      return false;
    }
  }
}
