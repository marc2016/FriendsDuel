package de.friendsduel.round.whoami;

import org.jspecify.annotations.Nullable;

public record WhoAmIEntry(
    WhoAmIKind kind,
    @Nullable String text,
    @Nullable WhoAmIAnswer answer,
    @Nullable WhoAmICounts counts,
    @Nullable Boolean correct) {}
