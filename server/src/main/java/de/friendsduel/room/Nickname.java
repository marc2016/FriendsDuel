package de.friendsduel.room;

public record Nickname(String value) {

  private static final int MIN_LENGTH = 2;
  private static final int MAX_LENGTH = 20;

  public Nickname {
    value = value == null ? "" : value.strip();
    if (value.length() < MIN_LENGTH || value.length() > MAX_LENGTH) {
      throw new RejectionException(
          "Der Spitzname muss %d bis %d Zeichen lang sein.".formatted(MIN_LENGTH, MAX_LENGTH));
    }
  }

  public boolean isSameAs(Nickname other) {
    return value.equalsIgnoreCase(other.value);
  }
}
