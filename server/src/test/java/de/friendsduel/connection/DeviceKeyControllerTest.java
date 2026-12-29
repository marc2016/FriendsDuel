package de.friendsduel.connection;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.hamcrest.Matchers;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class DeviceKeyControllerTest {

  private static final String KEY = "abcdefghijklmnopqrstuvwxyz_-0123456789ABCDE";

  private final MockMvc server = MockMvcBuilders.standaloneSetup(new DeviceKeyController()).build();

  @Test
  void aKeyComesBackAsACookieThatLastsAsLongAsBrowsersAllow() throws Exception {
    keep("account", KEY, "https://game.example")
        .andExpect(status().isNoContent())
        .andExpect(
            header()
                .string(
                    HttpHeaders.SET_COOKIE,
                    Matchers.allOf(
                        Matchers.startsWith("friendsduel.signInKey=" + KEY + ";"),
                        Matchers.containsString("Path=/"),
                        Matchers.containsString("Max-Age=34560000"),
                        Matchers.containsString("Secure"),
                        Matchers.containsString("SameSite=Strict"))));
  }

  @Test
  void theCookieAlsoWorksWithoutHttps() throws Exception {
    keep("site-admin", KEY, "http://192.168.0.5:8000")
        .andExpect(
            header()
                .string(
                    HttpHeaders.SET_COOKIE,
                    Matchers.allOf(
                        Matchers.startsWith("friendsduel.siteAdminKey="),
                        Matchers.not(Matchers.containsString("Secure")))));
  }

  @Test
  void anythingButAKeyOfAKnownKindIsTurnedAway() throws Exception {
    keep("account", "a; Domain=example.org", "https://game.example")
        .andExpect(status().isBadRequest())
        .andExpect(header().doesNotExist(HttpHeaders.SET_COOKIE));
    keep("other", KEY, "https://game.example").andExpect(status().isNotFound());
  }

  private ResultActions keep(String kind, String key, String origin) throws Exception {
    return server.perform(
        put("/device-keys/" + kind)
            .header(HttpHeaders.ORIGIN, origin)
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"key\":\"%s\"}".formatted(key)));
  }
}
