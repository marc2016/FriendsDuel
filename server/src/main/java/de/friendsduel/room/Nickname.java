package de.friendsduel.room;

public final class Nickname {

  private static final int MIN_LENGTH = 2;
  private static final int MAX_LENGTH = 20;

  private Nickname() {}

  public static String validated(String rawNickname) {
    String nickname = rawNickname == null ? "" : rawNickname.strip();
    if (nickname.length() < MIN_LENGTH || nickname.length() > MAX_LENGTH) {
      throw new RejectionException(
          "Der Spitzname muss %d bis %d Zeichen lang sein.".formatted(MIN_LENGTH, MAX_LENGTH));
    }
    return nickname;
  }
}
