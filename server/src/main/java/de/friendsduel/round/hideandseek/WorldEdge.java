package de.friendsduel.round.hideandseek;

/** How far the closed part of the world reaches in from each side; nobody can walk onto it. */
public record WorldEdge(int left, int top, int right, int bottom) {}
