package de.friendsduel.round.picturezoom;

/** Whether the original of a Commons file can be loaded, so that its stages can be drawn. */
public interface PictureAvailability {

  boolean isLoadable(String file);
}
