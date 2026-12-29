"""Builds stage3d/figures/figures.glb: the skeleton, all parts of the avatar kit and all movements.

Run with Blender 5.3 as a Python module (Python 3.13):  pip install bpy==5.3.1
                                                        python stage3d/figures/blender/build.py
or with an installed Blender:  blender --background --python stage3d/figures/blender/build.py
"""

import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))

import bpy  # noqa: E402
import numpy as np  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402

import movements  # noqa: E402
import parts  # noqa: E402
from skeleton import BONES  # noqa: E402

TARGET = pathlib.Path(__file__).parent.parent / 'figures.glb'


def to_blender(point):
    """Godot looks along +z with y up, Blender's front is -y with z up."""
    x, y, z = point
    return Vector((x, -z, y))


def build_skeleton():
    armature = bpy.data.armatures.new('Skeleton')
    rig = bpy.data.objects.new('Skeleton', armature)
    bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT')
    for name, (parent, place) in BONES.items():
        bone = armature.edit_bones.new(name)
        # Every bone points up, so that its axes are those of the world.
        bone.head = to_blender(place)
        bone.tail = bone.head + Vector((0, 0, 0.08))
        bone.roll = 0
        if parent:
            bone.parent = armature.edit_bones[parent]
    bpy.ops.object.mode_set(mode='POSE')
    for bone in rig.pose.bones:
        bone.rotation_mode = 'QUATERNION'
    return rig


def build_part(part, rig):
    if not part.points:
        return
    mesh = bpy.data.meshes.new(part.name)
    mesh.from_pydata([to_blender(p) for p in part.points], [], part.faces)
    for role in sorted(set(part.roles)):
        mesh.materials.append(bpy.data.materials.get(role) or bpy.data.materials.new(role))
    slots = {material.name: i for i, material in enumerate(mesh.materials)}
    for face, role in zip(mesh.polygons, part.roles):
        face.material_index = slots[role]
        face.use_smooth = True
    mesh.validate()
    thing = bpy.data.objects.new(part.name, mesh)
    bpy.context.collection.objects.link(thing)
    thing.parent = rig
    groups = {}
    for index, weights in enumerate(part.weights):
        for bone, weight in weights.items():
            groups.setdefault(bone, thing.vertex_groups.new(name=bone) if bone not in groups else None)
            groups[bone].add([index], weight, 'REPLACE')
    thing.modifiers.new('Skeleton', 'ARMATURE').object = rig
    # Flat ends and sharp edges stay sharp.
    mesh.set_sharp_from_angle(angle=np.radians(50))


def build_movement(name, seconds, rig):
    rig.animation_data_create()
    action = bpy.data.actions.new(name)
    action.use_fake_user = True
    rig.animation_data.action = action
    frames = round(seconds * movements.FRAMES_PER_SECOND)
    for frame in range(frames + 1):
        pose = movements.pose_of(name, (frame / frames) % 1)
        for bone in rig.pose.bones:
            turn = Matrix(pose.turns[bone.name].tolist())
            bone.rotation_quaternion = turn.to_quaternion()
            bone.location = Vector(pose.moves[bone.name])
            bone.keyframe_insert('rotation_quaternion', frame=frame)
            if bone.name in movements.MOVED:
                bone.keyframe_insert('location', frame=frame)
    rig.animation_data.action = None


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = movements.FRAMES_PER_SECOND
    # A pose for every frame, straight lines between them.
    bpy.context.preferences.edit.keyframe_new_interpolation_type = 'LINEAR'
    rig = build_skeleton()
    for part in parts.all_parts():
        build_part(part, rig)
    for name, seconds in movements.clips():
        build_movement(name, seconds, rig)
    for bone in rig.pose.bones:
        bone.rotation_quaternion = (1, 0, 0, 0)
        bone.location = (0, 0, 0)
    bpy.ops.export_scene.gltf(
        filepath=str(TARGET),
        export_format='GLB',
        export_yup=True,
        export_animation_mode='ACTIONS',
        export_force_sampling=False,
        export_optimize_animation_size=False,
        export_texcoords=False,
        export_def_bones=False,
        export_rest_position_armature=True,
    )
    print(f'{TARGET}: {TARGET.stat().st_size / 1e6:.2f} MB, {len(bpy.data.meshes)} models')


main()
