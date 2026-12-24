package de.friendsduel.timeline;

/**
 * An event that belongs on the timeline.
 *
 * @param event what happened, such as "erschienen" or "eröffnet"
 * @param year negative before our era
 * @param about whether the year is known only roughly, shown as "um 1450"
 * @param fact one sentence for the reveal
 * @param source where the year was checked
 * @param icon the name of the pixel icon in the web app
 */
public record TimelineCard(
    String id,
    String pack,
    String title,
    String event,
    int year,
    boolean about,
    String fact,
    String source,
    String icon) {}
