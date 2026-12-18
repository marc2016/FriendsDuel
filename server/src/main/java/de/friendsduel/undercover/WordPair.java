package de.friendsduel.undercover;

/** A pair of words: the word of the majority ({@code civilian}) and the spy's word. */
public record WordPair(
    String id, String pack, String civilian, String undercover, String difficulty) {}
