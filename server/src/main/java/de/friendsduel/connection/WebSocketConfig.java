package de.friendsduel.connection;

import de.friendsduel.world.WorldSocketHandler;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
class WebSocketConfig implements WebSocketConfigurer {

  private final RoomSocketHandler roomSocketHandler;
  private final ObjectProvider<WorldSocketHandler> worldSocketHandler;

  WebSocketConfig(
      RoomSocketHandler roomSocketHandler, ObjectProvider<WorldSocketHandler> worldSocketHandler) {
    this.roomSocketHandler = roomSocketHandler;
    this.worldSocketHandler = worldSocketHandler;
  }

  @Override
  public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
    // The interceptor replaces Spring's same-origin check, which compares the scheme too and so
    // turns away every browser behind a proxy that ends HTTPS.
    registry
        .addHandler(roomSocketHandler, "/ws")
        .setAllowedOriginPatterns("*")
        .addInterceptors(new SameHostOrigin());
    worldSocketHandler.ifAvailable(handler ->
        registry
            .addHandler(handler, "/ws/world")
            .setAllowedOriginPatterns("*")
            .addInterceptors(new SameHostOrigin()));
  }
}
