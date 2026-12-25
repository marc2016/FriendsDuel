package de.friendsduel.protocol;

/** Whether the report can be about an entry of a catalog, without telling which one. */
public record ReportBegun(boolean aboutContent) implements ServerMessage {}
