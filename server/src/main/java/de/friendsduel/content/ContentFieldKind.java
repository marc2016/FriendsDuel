package de.friendsduel.content;

/** What a field of a form holds. */
public enum ContentFieldKind {
  LINE,
  TEXT,
  NUMBER,
  DECIMAL,
  CHOICE,
  SWITCH,
  /** Several short texts. */
  LIST,
  /** Several items with fields of their own. */
  GROUPS,
  /** The name of a picture on the cards of the timeline. */
  TIMELINE_ICON
}
