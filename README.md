Radial Grid Maker

One-button radial grid rig for Adobe After Effects. Arranges your selected layers in a circle driven by a single control null — including the feature Grid Builder's radial mode doesn't have: a per-layer slider that shifts each layer individually along the circumference.

No plugins, no installs beyond the script itself. The rig runs entirely on native expression controls, so projects stay portable — anyone can open them without having the script.

Requirements
After Effects 2020 (17.0.1) or newer for the Orientation dropdown.
Older versions still work — the dropdown automatically falls back to a numeric slider (1 = Forward, 2 = Screen, 3 = Center).
Installation

Option A — Dockable panel (recommended)

Copy RadialGridMaker.jsx into the ScriptUI Panels folder:
Windows: C:\Program Files\Adobe\Adobe After Effects <version>\Support Files\Scripts\ScriptUI Panels\
macOS: /Applications/Adobe After Effects <version>/Scripts/ScriptUI Panels/
Restart After Effects.
Open Window > RadialGridMaker.jsx and dock the panel anywhere.

Option B — Run once, no install

Go to File > Scripts > Run Script File... and pick the .jsx. It opens as a floating palette.
Quick Start
Select the layers you want on the ring. Top layer in the stack = position 1, counting down.
Click Create Radial Grid.
A red null named Radial Grid CTRL appears at comp center. All master controls live in its Effect Controls panel.
Every rigged layer gets its own Grid Position slider.

Move the null to move the whole ring — the layers follow it live.

Controls on the Null

GRID GROUP

Grid | Radius — size of the circle in pixels. Default: 25% of comp height.
Grid | Spread — number of slots on the ring. Defaults to your layer count. Raise it above the count and the layers occupy only an arc of the circle.
Grid | Rotation — angle dial that slides the entire formation around the circumference.
Grid | Assemble — the build-on slider. At 0, every layer sits stacked at the start point (12 o'clock). At 100, each layer sits at its own slot. Keyframe 0 → 100 for a fan-out reveal.

TRANSFORM GROUP

Transform | Scale — master scale as a percentage of each layer's own scale (100 = untouched).
Transform | Opacity — master opacity as a percentage of each layer's own opacity, so individual opacity values are respected.

OPTIONS GROUP

Options | Orientation — dropdown with three modes:
Forward — layers turn as they travel around the circle, like stickers on a spinning wheel.
Screen — layers always stay upright.
Center — each layer's top edge points at the middle of the ring.
The Per-Layer Slider — Grid Position

The headline feature. Each layer's Grid Position slider defaults to its slot number (1, 2, 3...).

Whole numbers snap to slots.
Decimals slide smoothly along the arc — 2.5 sits halfway between slot 2 and slot 3.
Values wrap — 7 on a 6-slot ring lands back at slot 1.
Keyframe it to send one layer orbiting around the ring while the others hold still.
Recipes
Fan-out reveal: keyframe Grid | Assemble from 0 to 100, add Easy Ease.
Arc instead of full circle: set Grid | Spread higher than your layer count, then park the arc where you want it with Grid | Rotation.
Orbiting satellite: keyframe one layer's Grid Position from its slot to slot + 6 (full lap on a 6-slot ring).
Spinning wheel: keyframe Grid | Rotation with Orientation set to Forward.
Multiple rings: run the script again on a new selection — you'll get Radial Grid CTRL 2, fully independent.
Good to Know
The script overwrites any existing Position, Rotation, Scale, and Opacity expressions on the layers it rigs.
Layers with separated X/Y position dimensions get re-joined — the rig requires it.
Don't rename the null. Expressions find it by name; renaming breaks the link and layers fall back to their own transforms. Rename it back and the ring snaps right back.
Deleting the null is safe. Every expression has a fallback, so layers simply return to their original transforms instead of erroring.
Cameras, lights, and audio-only layers are skipped automatically.
Locked layers are handled — temporarily unlocked, rigged, re-locked.
Re-running on already-rigged layers reuses their Grid Position sliders (no duplicates) and points them at the newest null.
v1 is built for 2D layers. 3D layers keep their Z position, but the ring math is 2D.
Troubleshooting
Layers jumped back to their original spots — the control null was renamed or deleted. Restore the exact name Radial Grid CTRL (or undo) and the ring returns.
Orientation appears as a slider called "Options | Orientation (1F 2S 3C)" — you're on AE older than 17.0.1. Use 1 = Forward, 2 = Screen, 3 = Center.
Nothing happened on click — make sure a composition is active and at least one visual layer (shape, text, solid, footage) is selected.
Version History

v1.0 — Initial release. Radial grid from selected layers, per-layer circumference slider, Spread/arc support, Assemble reveal, three orientation modes, master scale/opacity, safe fallbacks throughout.
