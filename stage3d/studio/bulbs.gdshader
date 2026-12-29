shader_type spatial;
render_mode unshaded, shadows_disabled;

uniform bool still = false;
varying float glow;

// The bulbs light up in turn, a third of them at a time.
void vertex() {
	float turn = fract(TIME * 0.35 + INSTANCE_CUSTOM.r);
	glow = still ? 0.8 : 0.45 + 0.55 * smoothstep(0.35, 0.0, abs(turn - 0.5));
}

void fragment() {
	ALBEDO = mix(vec3(0.55, 0.28, 0.05), vec3(1.0, 0.86, 0.5), glow);
}
