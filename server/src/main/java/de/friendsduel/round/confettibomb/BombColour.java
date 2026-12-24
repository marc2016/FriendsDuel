package de.friendsduel.round.confettibomb;

/** The colours on the bomb. Every device also shows their name or a pattern. */
public enum BombColour {
  RED("rot"),
  BLUE("blau"),
  YELLOW("gelb"),
  GREEN("grün"),
  WHITE("weiß"),
  PURPLE("lila");

  private final String german;

  BombColour(String german) {
    this.german = german;
  }

  String german() {
    return german;
  }

  /** The adjective with an ending, such as {@code roten}; "lila" never takes one. */
  String with(String ending) {
    return this == PURPLE ? german : german + ending;
  }
}
