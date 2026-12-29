class_name ArrivalTimeline
extends RefCounted
## Where the red carpet stands at a given moment. Everything follows from the time alone, so every
## screen shows the same frame and a reload joins at the right place. The parts are those of
## web/src/looks/redCarpet/introTimeline.ts, which must change together with these.

const OPENING_MILLIS := 3000.0
const ARRIVAL_MILLIS := 4000.0
const CLOSING_MILLIS := 2500.0

# Within one arrival, in milliseconds.
const DRIVE_IN := Vector2(0, 1100)
## The camera cuts to the carpet; the guest already stands in the car door then.
const CUT_TO_CARPET := 1050.0
const STEP_OUT := Vector2(1100, 1500)
const DRIVE_OFF := Vector2(1700, 2700)
const WALK := Vector2(1500, 2450)
const WAVE := Vector2(2450, 3050)
const GO_IN := Vector2(3050, 3900)
const DOOR_SWING_MILLIS := 180.0

const FLASH_MILLIS := 140.0
const ARRIVAL_FLASHES: Array[float] = [1750, 2000, 2300, 2550, 2800, 3050, 3300]
const OPENING_FLASHES: Array[Vector2i] = [
	Vector2i(900, 1), Vector2i(1300, 3), Vector2i(1700, 0), Vector2i(2000, 2), Vector2i(2400, 1)
]

# Metres. The guest's car door stops at x = 0; the carpet runs from the kerb (z = 0) to the
# entrance along -z. The limousine drives along +x.
const LIMO_DOOR_X := -1.35
const LIMO_FROM := -26.0
const LIMO_TO := 30.0
const LIMO_Z := 1.3
const GUEST_IN_CAR_Z := 0.05
const GUEST_OUT_Z := -0.5
const WAVE_Z := -2.2
const DOOR_Z := -6.0
# The camera cuts after the wave, and the guest is further along the carpet then: the way is too
# long for a stroll in the time there is.
const GUEST_AFTER_CUT_Z := -5.1
const GUEST_INSIDE_Z := -6.8


## The part of the intro ("opening", "arrival" or "closing"), the time since it began and, for an
## arrival, which guest it is.
static func moment_at(elapsed: float, arrivals: int) -> Dictionary:
	elapsed = maxf(0.0, elapsed)
	if elapsed < OPENING_MILLIS:
		return {"part": "opening", "index": -1, "at": elapsed}
	var since := elapsed - OPENING_MILLIS
	var index := int(floorf(since / ARRIVAL_MILLIS))
	if index < arrivals:
		return {"part": "arrival", "index": index, "at": since - index * ARRIVAL_MILLIS}
	# Until the server ends the pause, the last frame stays.
	var at := minf(since - arrivals * ARRIVAL_MILLIS, CLOSING_MILLIS - 1.0)
	return {"part": "closing", "index": -1, "at": at}


static func progress(t: float, span: Vector2) -> float:
	return clampf((t - span.x) / (span.y - span.x), 0.0, 1.0)


static func within(t: float, span: Vector2) -> bool:
	return t >= span.x and t < span.y


static func ease_out(p: float) -> float:
	return 1.0 - pow(1.0 - p, 3.0)


static func ease_in(p: float) -> float:
	return pow(p, 3.0)


static func smooth(p: float) -> float:
	return p * p * (3.0 - 2.0 * p)


## The middle of the limousine: it drives in, waits while the guest steps out and drives off.
static func limousine_x(t: float) -> float:
	var stop := -LIMO_DOOR_X
	if t < DRIVE_OFF.x:
		return lerpf(LIMO_FROM, stop, ease_out(progress(t, DRIVE_IN)))
	return lerpf(stop, LIMO_TO, ease_in(progress(t, DRIVE_OFF)))


## How far the car door is open, from 0 to 1.
static func car_door(t: float) -> float:
	var opens := progress(t, Vector2(STEP_OUT.x - DOOR_SWING_MILLIS, STEP_OUT.x))
	var closes := progress(t, Vector2(DRIVE_OFF.x - DOOR_SWING_MILLIS, DRIVE_OFF.x))
	return smooth(opens) - smooth(closes)


## Nobody sees the guest before the cut to the car door or once inside the show building.
static func guest_visible(t: float) -> bool:
	return t >= CUT_TO_CARPET and t < GO_IN.y


static func guest_z(t: float) -> float:
	if t < STEP_OUT.y:
		return lerpf(GUEST_IN_CAR_Z, GUEST_OUT_Z, smooth(progress(t, STEP_OUT)))
	if t < GO_IN.x:
		return lerpf(GUEST_OUT_Z, WAVE_Z, progress(t, WALK))
	return lerpf(GUEST_AFTER_CUT_Z, GUEST_INSIDE_Z, progress(t, GO_IN))


## The one moment of a shot at which the guest stands with reduced motion: waving, then at the
## entrance.
static func still_time(t: float) -> float:
	return WAVE.x if t < GO_IN.x else GO_IN.x


## How deep the guest still bends in the car while stepping out, from 1 to 0.
static func guest_crouch(t: float) -> float:
	return 1.0 - ease_out(progress(t, STEP_OUT))


## The flash that is going off as {"by", "since"}, or an empty dictionary. On the carpet it is the
## photographer nearest to the guest; photographer_zs says where each of them stands.
static func active_flash(moment: Dictionary, photographer_zs: Array[float]) -> Dictionary:
	var at: float = moment.at
	if moment.part == "opening":
		for flash in OPENING_FLASHES:
			if at >= flash.x and at < flash.x + FLASH_MILLIS:
				return {"by": flash.y, "since": at - flash.x}
	elif moment.part == "arrival":
		for start in ARRIVAL_FLASHES:
			if at >= start and at < start + FLASH_MILLIS:
				return {"by": nearest(guest_z(start), photographer_zs), "since": at - start}
	return {}


static func nearest(z: float, zs: Array[float]) -> int:
	var best := 0
	for index in zs.size():
		if absf(zs[index] - z) < absf(zs[best] - z):
			best = index
	return best
