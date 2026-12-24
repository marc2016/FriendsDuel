package de.friendsduel.account;

import de.friendsduel.room.Avatar;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.UUID;
import java.util.regex.Pattern;
import org.jspecify.annotations.Nullable;
import org.springframework.security.crypto.password.PasswordEncoder;

public record Account(
    UUID id,
    String username,
    Nickname nickname,
    @Nullable Avatar avatar,
    String passwordHash,
    Instant registeredAt,
    boolean superAdmin,
    boolean blocked) {

  private static final Pattern USERNAME = Pattern.compile("[A-Za-z0-9_-]{3,20}");
  private static final int MIN_PASSWORD_LENGTH = 8;
  // BCrypt only takes the first 72 bytes of a password into account.
  private static final int MAX_PASSWORD_BYTES = 72;

  public static Account registered(
      String username, String password, PasswordEncoder encoder, Instant now) {
    String strippedUsername = withoutSpacesAround(username);
    requireValidUsername(strippedUsername);
    requireValidPassword(password);
    return new Account(
        UUID.randomUUID(),
        strippedUsername,
        new Nickname(strippedUsername),
        null,
        encoder.encode(password),
        now,
        false,
        false);
  }

  public Account withProfile(Nickname newNickname, @Nullable Avatar newAvatar) {
    return new Account(
        id, username, newNickname, newAvatar, passwordHash, registeredAt, superAdmin, blocked);
  }

  public Account withPassword(String newPassword, PasswordEncoder encoder) {
    requireValidPassword(newPassword);
    return new Account(
        id,
        username,
        nickname,
        avatar,
        encoder.encode(newPassword),
        registeredAt,
        superAdmin,
        blocked);
  }

  public Account withStanding(boolean isSuperAdmin, boolean isBlocked) {
    return new Account(
        id, username, nickname, avatar, passwordHash, registeredAt, isSuperAdmin, isBlocked);
  }

  static @Nullable String withoutSpacesAround(@Nullable String username) {
    return username == null ? null : username.strip();
  }

  private static void requireValidUsername(String username) {
    if (username == null || !USERNAME.matcher(username).matches()) {
      throw new RejectionException(
          "Der Benutzername muss 3 bis 20 Zeichen lang sein und darf nur Buchstaben von A bis Z,"
              + " Ziffern, - und _ enthalten.");
    }
  }

  private static void requireValidPassword(String password) {
    if (password == null || password.length() < MIN_PASSWORD_LENGTH) {
      throw new RejectionException(
          "Das Passwort muss mindestens %d Zeichen lang sein.".formatted(MIN_PASSWORD_LENGTH));
    }
    if (password.getBytes(StandardCharsets.UTF_8).length > MAX_PASSWORD_BYTES) {
      throw new RejectionException(
          "Das Passwort ist zu lang: höchstens %d Bytes, Umlaute und Sonderzeichen zählen mehrfach."
              .formatted(MAX_PASSWORD_BYTES));
    }
  }
}
