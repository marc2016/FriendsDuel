shader_type spatial;
render_mode cull_disabled, shadows_disabled;

uniform float clock = 0.0;
uniform vec3 area = vec3(10.0, 6.0, 4.0);
uniform bool upward = false;

varying vec3 piece_colour;

mat3 turn(vec3 axis, float angle) {
	float s = sin(angle);
	float c = cos(angle);
	vec3 a = normalize(axis);
	return mat3(
		vec3(c + a.x * a.x * (1.0 - c), a.y * a.x * (1.0 - c) + a.z * s, a.z * a.x * (1.0 - c) - a.y * s),
		vec3(a.x * a.y * (1.0 - c) - a.z * s, c + a.y * a.y * (1.0 - c), a.z * a.y * (1.0 - c) + a.x * s),
		vec3(a.x * a.z * (1.0 - c) + a.y * s, a.y * a.z * (1.0 - c) - a.x * s, c + a.z * a.z * (1.0 - c)));
}

void vertex() {
	vec4 dice = INSTANCE_CUSTOM;
	mat3 spin = turn(vec3(dice.r - 0.5, 0.6, dice.b - 0.5), clock * (3.0 + dice.a * 6.0) + dice.g * 6.28);
	vec3 place;
	if (upward) {
		float speed = 0.65 + 0.35 * dice.b;
		float t = clock / 1.8;
		place = vec3((dice.r - 0.5) * area.x * (0.25 + 1.4 * t),
			area.y * speed * 4.0 * t * (1.05 - t),
			(dice.g - 0.5) * area.z * (0.25 + 1.4 * t));
		// Shrinks away instead of lying around.
		VERTEX *= smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(0.75, 1.0, t));
	} else {
		float t = max(clock - dice.g * 1.4, 0.0);
		float fall = 1.9 + dice.a * 0.9;
		float height = area.y - t * fall;
		place = vec3((dice.r - 0.5) * area.x + sin(t * (1.2 + dice.b * 1.6) + dice.a * 6.28) * 0.35,
			max(height, 0.02 + dice.b * 0.01),
			(dice.b - 0.5) * area.z);
		if (height < 0.02) {
			// Landed: lies flat on the floor.
			spin = turn(vec3(1.0, 0.0, 0.0), 1.5708) * turn(vec3(0.0, 0.0, 1.0), dice.a * 6.28);
		}
		VERTEX *= step(0.001, t) * (1.0 - smoothstep(4.1, 4.6, clock));
	}
	VERTEX = spin * VERTEX + place;
	NORMAL = spin * NORMAL;
	piece_colour = COLOR.rgb;
}

void fragment() {
	// Vertex colours come in sRGB.
	vec3 linear = pow(piece_colour, vec3(2.2));
	ALBEDO = linear;
	EMISSION = linear * 0.6;
	ROUGHNESS = 0.35;
}
