package de.friendsduel.connection;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
class WebSocketConfig implements WebSocketConfigurer {

  private final RoomSocketHandler roomSocketHandler;

  WebSocketConfig(RoomSocketHandler roomSocketHandler) {
    this.roomSocketHandler = roomSocketHandler;
  }

  @Override
  public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
    // The interceptor replaces Spring's same-origin check, which compares the scheme too and so
    // turns away every browser behind a proxy that ends HTTPS.
    registry
        .addHandler(roomSocketHandler, "/ws")
        .setAllowedOriginPatterns("*")
        .addInterceptors(new SameHostOrigin());
  }
}
