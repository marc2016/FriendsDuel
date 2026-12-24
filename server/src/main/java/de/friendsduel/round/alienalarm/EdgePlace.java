package de.friendsduel.round.alienalarm;

/** A place on the edge of the field, counted clockwise from the upper left corner. */
record EdgePlace(int x, int y) {

  static EdgePlace at(int edge) {
    int width = AlienAlarmRules.WIDTH;
    int height = AlienAlarmRules.HEIGHT;
    int along = Math.floorMod(edge, AlienAlarmRules.EDGE);
    if (along < width) {
      return new EdgePlace(along, 0);
    }
    if (along < width + height) {
      return new EdgePlace(width, along - width);
    }
    if (along < 2 * width + height) {
      return new EdgePlace(2 * width + height - along, height);
    }
    return new EdgePlace(0, AlienAlarmRules.EDGE - along);
  }
}
