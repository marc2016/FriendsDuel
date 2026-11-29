package de.friendsduel.room;

import java.security.SecureRandom;

public final class RoomCode {

  private static final String EASY_TO_TYPE = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  private static final int LENGTH = 5;
  private static final SecureRandom RANDOM = new SecureRandom();

  private RoomCode() {}

  public static String random() {
    var code = new StringBuilder(LENGTH);
    for (int position = 0; position < LENGTH; position++) {
      code.append(EASY_TO_TYPE.charAt(RANDOM.nextInt(EASY_TO_TYPE.length())));
    }
    return code.toString();
  }
}
