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
    registry.addHandler(roomSocketHandler, "/ws");
  }
}
