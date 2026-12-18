package de.friendsduel.round.musicquiz.deezer;

import org.jspecify.annotations.Nullable;

/** A recording at Deezer with its 30-second preview. */
public record DeezerTrack(
    long id, String title, String artist, String previewUrl, @Nullable String coverUrl) {}
