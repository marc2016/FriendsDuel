package de.friendsduel;

import java.util.stream.Stream;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.support.GenericApplicationContext;

final class RestartableServers {

  private RestartableServers() {}

  static ConfigurableApplicationContext startServerOn(TestDatabase database, String... arguments) {
    return new SpringApplicationBuilder(FriendsDuelApplication.class)
        .run(argumentsFor(database, arguments));
  }

  static ConfigurableApplicationContext startServerOn(
      TestDatabase database, ArtificialTime time, String... arguments) {
    return new SpringApplicationBuilder(FriendsDuelApplication.class)
        .initializers(context ->
            ((GenericApplicationContext) context)
                .registerBean(
                    ArtificialTime.class, () -> time, definition -> definition.setPrimary(true)))
        .run(argumentsFor(database, arguments));
  }

  static int portOf(ConfigurableApplicationContext server) {
    return server.getEnvironment().getRequiredProperty("local.server.port", Integer.class);
  }

  private static String[] argumentsFor(TestDatabase database, String... arguments) {
    return Stream.concat(
            Stream.of(
                "--server.port=0",
                "--spring.datasource.url=" + database.url(),
                "--spring.datasource.username=" + database.username(),
                "--spring.datasource.password=" + database.password()),
            Stream.of(arguments))
        .toArray(String[]::new);
  }
}
