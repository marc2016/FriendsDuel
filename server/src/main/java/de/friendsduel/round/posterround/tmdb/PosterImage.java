package de.friendsduel.round.posterround.tmdb;

import de.friendsduel.round.posterround.PosterReveal;

public record PosterImage(
    int tmdbId, String posterPath, PosterReveal reveal, int stage, long tileSeed) {}
