## What the page tells about times, worked out for one moment. The page decides the order and the
## times (web/src/looks/studioBreak), so that every look and every screen shows the same.
class_name CornerTiming
extends RefCounted


## How far everyone is on the way to the sofas: 0 at the desks, 1 on the sofa. `way` is a list of
## {at, share} with times of the server in milliseconds; between two of them the way is even.
static func share_at(way: Array, now: float) -> float:
	if way.is_empty():
		return 1.0
	if now <= way[0].at:
		return way[0].share
	for i in range(1, way.size()):
		var before: Dictionary = way[i - 1]
		var after: Dictionary = way[i]
		if now < after.at:
			return lerpf(before.share, after.share, progress(before.at, after.at - before.at, now))
	return way[-1].share


## 1 while everyone walks to the sofas, -1 back to the desks, 0 if nobody walks.
static func direction_at(way: Array, now: float) -> int:
	for i in range(1, way.size()):
		if now >= way[i - 1].at and now < way[i].at:
			return signi(int(signf(float(way[i].share) - float(way[i - 1].share))))
	return 0


## How much of a step that began at `started_at` and lasts `millis` is over, 0 to 1.
static func progress(started_at: float, millis: float, now: float) -> float:
	if millis <= 0.0:
		return 1.0
	return clampf((now - started_at) / millis, 0.0, 1.0)


static func eased(share: float) -> float:
	return share * share * (3.0 - 2.0 * share)
