shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, shadows_disabled;

void fragment() {
	float away = length(UV * 2.0 - 1.0);
	ALBEDO = vec3(1.0, 0.75, 0.28) * (0.5 * smoothstep(1.0, 0.0, away) + smoothstep(0.08, 0.0, abs(away - 0.85)));
}
