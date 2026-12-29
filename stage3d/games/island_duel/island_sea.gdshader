// The calm sea around the island: slow bands of light, still with reduced motion.
shader_type spatial;
render_mode unshaded;

uniform float moving = 1.0;
varying vec2 place;

void vertex() {
	place = VERTEX.xy;
}

void fragment() {
	float time = TIME * 0.35 * moving;
	float wave = sin(place.y * 0.13 + sin(place.x * 0.06 + time) * 2.2 + time);
	wave *= sin(place.x * 0.05 - place.y * 0.03 - time * 0.7);
	vec3 deep = vec3(0.075, 0.27, 0.55);
	vec3 light = vec3(0.17, 0.45, 0.76);
	ALBEDO = mix(deep, light, smoothstep(0.35, 0.6, wave) * 0.55 + 0.12);
}
