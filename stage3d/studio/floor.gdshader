shader_type spatial;
render_mode unshaded, shadows_disabled;

uniform vec2 red_at = vec2(-3.6, 5.0);
uniform vec2 blue_at = vec2(3.6, 5.0);
uniform float wall_half = 6.0;
varying vec3 place;

void vertex() {
	place = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

float pool(vec2 middle, vec2 reach) {
	vec2 away = (place.xz - middle) / reach;
	return exp(-dot(away, away));
}

// A polished floor: the glow of the wall mirrored in it and a pool of light around each desk.
void fragment() {
	vec3 colour = vec3(0.020, 0.018, 0.085);
	vec2 tile = abs(fract(place.xz / 1.6) - 0.5);
	colour *= 1.0 - 0.25 * smoothstep(0.485, 0.495, max(tile.x, tile.y));
	float below = smoothstep(wall_half + 1.2, wall_half - 1.5, abs(place.x));
	colour += vec3(0.05, 0.05, 0.22) * below * exp(-max(place.z, 0.0) * 0.45);
	colour += vec3(0.42, 0.06, 0.09) * pool(red_at, vec2(3.0, 1.7));
	colour += vec3(0.05, 0.18, 0.42) * pool(blue_at, vec2(3.0, 1.7));
	colour += vec3(0.20, 0.15, 0.05) * pool(vec2(0.0, 4.6), vec2(1.3, 1.0));
	ALBEDO = colour;
}
