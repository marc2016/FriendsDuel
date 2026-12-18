package de.friendsduel.round.picturezoom.commons;

/** One stage of a Commons picture, zoomed in on its focus. Stage 20 is the whole picture. */
public record PictureImage(String file, double focusX, double focusY, int stage) {}
