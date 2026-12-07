package de.friendsduel.siteadmin;

public final class TestSiteSettings {

  private TestSiteSettings() {}

  public static SiteSettings withTmdbApiKey(String tmdbApiKey) {
    return new SiteSettings(new InMemorySiteSettingsStore(), tmdbApiKey, false, event -> {});
  }

  public static SiteSettings withTestRoundSwitchedOn() {
    return new SiteSettings(new InMemorySiteSettingsStore(), "", true, event -> {});
  }
}
