package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.support.GenericApplicationContext;
import org.springframework.core.env.Environment;
import org.springframework.core.env.MapPropertySource;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

class FreshDatabaseInitializerTest {

  private final FreshDatabaseInitializer initializer = new FreshDatabaseInitializer();

  @Test
  void eachContextGetsAnEmptyDatabaseOfItsOwn() {
    var first = new GenericApplicationContext();
    var second = new GenericApplicationContext();

    initializer.initialize(first);
    initializer.initialize(second);

    assertThat(urlOf(first)).isNotEqualTo(urlOf(second));
    assertThat(tablesIn(first)).isEmpty();
  }

  @Test
  void aContextWithADatabaseOfItsOwnKeepsIt() {
    var context = new GenericApplicationContext();
    context
        .getEnvironment()
        .getPropertySources()
        .addFirst(
            new MapPropertySource(
                "own", Map.of("spring.datasource.url", "jdbc:postgresql://elsewhere/own")));

    initializer.initialize(context);

    assertThat(urlOf(context)).isEqualTo("jdbc:postgresql://elsewhere/own");
    assertThat(context.getEnvironment().getProperty("spring.datasource.username")).isNull();
  }

  private static String urlOf(ConfigurableApplicationContext context) {
    return context.getEnvironment().getProperty("spring.datasource.url");
  }

  private static List<String> tablesIn(ConfigurableApplicationContext context) {
    Environment environment = context.getEnvironment();
    return JdbcClient.create(
            new DriverManagerDataSource(
                urlOf(context),
                environment.getProperty("spring.datasource.username"),
                environment.getProperty("spring.datasource.password")))
        .sql("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'")
        .query(String.class)
        .list();
  }
}
