package de.friendsduel.round.picturewhispers;

import de.friendsduel.room.Nickname;

/** The step a player liked best in the chain with this index; the steps count from 1 on. */
record WhisperVote(int chain, Nickname voter, int step) {}
