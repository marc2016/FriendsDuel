package de.friendsduel.room;

/** Whether the participants see the games of the evening before they start. */
public enum EveningPreview {
  /** Everyone sees the whole playlist. */
  SHOWN,
  /** Only the room admin sees the games; everyone else sees face-down cards until a game starts. */
  SURPRISE
}
