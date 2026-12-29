shader_type spatial;
// Everything that stands on a field. The colour comes with the solid; alpha 0 shines by itself.
// At night only what a light reaches is seen: light_map shows the field from above, red for the
// picture of a camera and green for the light of a torch. A side is as bright as the ground at its
// foot, so light falls on walls and pictures too.
render_mode cull_back;

uniform sampler2D field_light : filter_linear, repeat_disable;
// Width and height of the field; the third part is how much the ground is stretched.
uniform vec3 field_size = vec3(1.0);
// How bright the dark is, 1 by day.
uniform float field_night = 1.0;
uniform vec4 field_camera_light;
// How much of the colour of a camera lies over what it sees.
uniform float field_camera_tint = 0.16;
uniform vec4 field_torch_light;

varying vec2 foot;

void vertex() {
	vec3 place = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	vec3 side = normalize(MODEL_NORMAL_MATRIX * NORMAL);
	foot = (vec2(place.x, place.z / field_size.z) + side.xz * 6.0) / field_size.xy;
}

void fragment() {
	float shine = 1.0 - COLOR.a;
	vec3 colour = COLOR.rgb;
	if (field_night < 1.0) {
		vec2 lit = smoothstep(vec2(0.25), vec2(0.6), texture(field_light, foot).rg);
		float bright = max(field_night, max(lit.r * field_camera_light.a, lit.g * field_torch_light.a));
		colour *= mix(vec3(0.75, 0.75, 1.3), vec3(1.0), bright) * bright;
		colour = mix(colour, field_camera_light.rgb, lit.r * (1.0 - lit.g) * field_camera_tint);
		colour = mix(colour, colour * field_torch_light.rgb, lit.g);
	}
	ALBEDO = colour * (1.0 - shine);
	EMISSION = COLOR.rgb * shine;
	ROUGHNESS = 0.75;
	SPECULAR = 0.25;
}
