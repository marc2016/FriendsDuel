shader_type spatial;
render_mode unshaded, shadows_disabled;

uniform bool still = false;
uniform float clapping = 0.0;
uniform float shocked = 0.0;
uniform vec3 hair[6] : source_color;
uniform vec3 shirts[5] : source_color;
varying vec3 paint;

void vertex() {
	float mine = INSTANCE_CUSTOM.a;
	float t = still ? 0.0 : TIME;
	bool arm = COLOR.g > 0.5;
	float side = sign(VERTEX.x);
	if (arm) {
		float hands = max(clapping, shocked);
		float beat = 0.5 + 0.5 * sin(t * 15.0 + mine * 6.3);
		VERTEX.y += mix(-0.75, -0.06, hands);
		VERTEX.x -= side * hands * mix(0.02, 0.2 * beat, clapping);
	}
	VERTEX.y += abs(sin(t * 6.0 + mine * 6.3)) * 0.07 * clapping;
	VERTEX.x += sin(t * 0.8 + mine * 6.3) * 0.015;
	paint = arm && COLOR.r > 0.5 ? vec3(0.55, 0.30, 0.18) : COLOR.r > 0.5 ? hair[int(INSTANCE_CUSTOM.r + 0.5)] : shirts[int(INSTANCE_CUSTOM.g + 0.5)];
}

void fragment() {
	// Light comes from the stage in front of them, so only their edges shine.
	float edge = pow(1.0 - abs(dot(NORMAL, VIEW)), 2.0);
	ALBEDO = paint * 0.30 + vec3(0.012, 0.010, 0.035) + (paint + vec3(0.30, 0.26, 0.6)) * edge * 0.6;
}
