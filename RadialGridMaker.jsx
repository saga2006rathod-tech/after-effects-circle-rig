/*
    ─────────────────────────────────────────────────────────────
    RadialGridMaker.jsx — v1.0
    Arrange selected layers in a radial grid, driven by one null.
    ─────────────────────────────────────────────────────────────

    INSTALL (dockable panel):
      Copy this file into the ScriptUI Panels folder, restart AE,
      then open it from the Window menu.
        Windows: C:\Program Files\Adobe\Adobe After Effects <ver>\
                 Support Files\Scripts\ScriptUI Panels\
        macOS:   /Applications/Adobe After Effects <ver>/
                 Scripts/ScriptUI Panels/
      One-off use instead: File > Scripts > Run Script File...

    USE:
      1. Select the layers you want on the ring.
      2. Click "Create Radial Grid".
      3. All controls live on the "Radial Grid CTRL" null:
           Grid | Radius        size of the circle (px)
           Grid | Spread        number of slots (raise above the
                                layer count to form an arc)
           Grid | Rotation      slide the whole formation around
           Grid | Assemble      0 = all stacked at 12 o'clock,
                                100 = everyone at their own slot
           Transform | Scale    master scale (100 = untouched)
           Transform | Opacity  % of each layer's own opacity
           Options | Orientation  Forward / Screen / Center
      4. Each layer gets a "Grid Position" slider. Whole numbers
         snap to slots; decimals slide along the circumference
         (2.5 = halfway between slot 2 and slot 3).

    NOTES:
      - Move the null to move the whole grid. Don't rename it —
        the expressions find it by name.
      - Deleting the null safely returns layers to their own
        transforms (every expression has a fallback).
      - Run again on a new selection for a second, independent
        grid ("Radial Grid CTRL 2", ...).
      - Layers with separated Position dimensions get re-joined
        (required for the rig).
*/

(function radialGridMaker(thisObj) {

    var SCRIPT_NAME = "Radial Grid Maker";
    var CTRL_BASE_NAME = "Radial Grid CTRL";
    var SLOT_SLIDER = "Grid Position";

    // ───────────────────────── helpers ─────────────────────────

    function layerNameExists(comp, name) {
        for (var i = 1; i <= comp.numLayers; i++) {
            if (comp.layer(i).name === name) return true;
        }
        return false;
    }

    function uniqueLayerName(comp, base) {
        var name = base;
        var n = 2;
        while (layerNameExists(comp, name)) {
            name = base + " " + n;
            n++;
        }
        return name;
    }

    function findEffectByName(layer, name) {
        var fxGroup = layer.property("ADBE Effect Parade");
        if (fxGroup === null) return null;
        for (var i = 1; i <= fxGroup.numProperties; i++) {
            if (fxGroup.property(i).name === name) return fxGroup.property(i);
        }
        return null;
    }

    // Adds a control, or reuses one with the same name (safe re-runs).
    function ensureControl(layer, matchName, name, val) {
        var existing = findEffectByName(layer, name);
        if (existing !== null && existing.matchName === matchName) {
            if (val !== null) existing.property(1).setValue(val);
            return existing;
        }
        var fx = layer.property("ADBE Effect Parade").addProperty(matchName);
        fx.name = name;
        if (val !== null) fx.property(1).setValue(val);
        return fx;
    }

    // Real dropdown on AE 2020+ (17.0.1); slider fallback elsewhere.
    function addOrientationControl(layer) {
        var ddName = "Options | Orientation";
        try {
            var fx = layer.property("ADBE Effect Parade").addProperty("ADBE Dropdown Control");
            // setPropertyParameters must run BEFORE renaming, and it
            // invalidates old references — use the returned property.
            var menuProp = fx.property(1).setPropertyParameters(["Forward", "Screen", "Center"]);
            menuProp.propertyGroup(1).name = ddName;
            return ddName;
        } catch (err) {
            // Clean up any half-made dropdown, then fall back.
            try {
                var fxGroup = layer.property("ADBE Effect Parade");
                for (var i = fxGroup.numProperties; i >= 1; i--) {
                    if (fxGroup.property(i).matchName === "ADBE Dropdown Control") {
                        fxGroup.property(i).remove();
                        break;
                    }
                }
            } catch (ignored) {}
            var sName = "Options | Orientation (1F 2S 3C)";
            ensureControl(layer, "ADBE Slider Control", sName, 1);
            return sName;
        }
    }

    // ─────────────────── expression builders ───────────────────

    function q(s) { return "\"" + s + "\""; }

    function buildPosExpr(ctrlName) {
        return [
            "// Radial Grid rig — controlled by " + ctrlName,
            "try {",
            "  var C = thisComp.layer(" + q(ctrlName) + ");",
            "  var r = C.effect(\"Grid | Radius\")(\"Slider\").value;",
            "  var spread = Math.max(1, C.effect(\"Grid | Spread\")(\"Slider\").value);",
            "  var rot = degreesToRadians(C.effect(\"Grid | Rotation\")(\"Angle\").value);",
            "  var asm = clamp(C.effect(\"Grid | Assemble\")(\"Slider\").value, 0, 100) / 100;",
            "  var slot = effect(" + q(SLOT_SLIDER) + ")(\"Slider\").value;",
            "  var a = -Math.PI / 2 + rot + ((slot - 1) * 2 * Math.PI / spread) * asm;",
            "  var ctr = C.toComp(C.anchorPoint);",
            "  var p = [ctr[0] + Math.cos(a) * r, ctr[1] + Math.sin(a) * r];",
            "  if (hasParent) p = parent.fromComp(p);",
            "  (value.length > 2) ? [p[0], p[1], value[2]] : p;",
            "} catch (err) {",
            "  value;",
            "}"
        ].join("\n");
    }

    function buildRotExpr(ctrlName, orientName) {
        return [
            "// Radial Grid rig — controlled by " + ctrlName,
            "try {",
            "  var C = thisComp.layer(" + q(ctrlName) + ");",
            "  var mode = Math.round(C.effect(" + q(orientName) + ")(1).value);",
            "  var rot = C.effect(\"Grid | Rotation\")(\"Angle\").value;",
            "  var spread = Math.max(1, C.effect(\"Grid | Spread\")(\"Slider\").value);",
            "  var asm = clamp(C.effect(\"Grid | Assemble\")(\"Slider\").value, 0, 100) / 100;",
            "  var slot = effect(" + q(SLOT_SLIDER) + ")(\"Slider\").value;",
            "  var travel = ((slot - 1) * 360 / spread) * asm;",
            "  if (mode == 1) {",
            "    value + rot + travel;        // Forward: turn with the wheel",
            "  } else if (mode == 3) {",
            "    value + rot + travel - 180;  // Center: top edge faces the middle",
            "  } else {",
            "    value;                       // Screen: stay upright",
            "  }",
            "} catch (err) {",
            "  value;",
            "}"
        ].join("\n");
    }

    function buildScaleExpr(ctrlName) {
        return [
            "// Radial Grid rig — controlled by " + ctrlName,
            "try {",
            "  var C = thisComp.layer(" + q(ctrlName) + ");",
            "  value * (C.effect(\"Transform | Scale\")(\"Slider\").value / 100);",
            "} catch (err) {",
            "  value;",
            "}"
        ].join("\n");
    }

    function buildOpacityExpr(ctrlName) {
        return [
            "// Radial Grid rig — controlled by " + ctrlName,
            "try {",
            "  var C = thisComp.layer(" + q(ctrlName) + ");",
            "  value * (C.effect(\"Transform | Opacity\")(\"Slider\").value / 100);",
            "} catch (err) {",
            "  value;",
            "}"
        ].join("\n");
    }

    // ───────────────────────── build ───────────────────────────

    function createRadialGrid(statusText) {
        var comp = app.project.activeItem;
        if (comp === null || !(comp instanceof CompItem)) {
            alert(SCRIPT_NAME + "\nOpen a composition and select some layers first.");
            return;
        }

        // Keep only layers that can take effects + transforms.
        var sel = comp.selectedLayers;
        var layers = [];
        for (var i = 0; i < sel.length; i++) {
            var L = sel[i];
            var okType = (L instanceof AVLayer) || (L instanceof TextLayer) || (L instanceof ShapeLayer);
            if (okType && L.hasVideo) layers.push(L);
        }
        if (layers.length < 1) {
            alert(SCRIPT_NAME + "\nSelect at least one visual layer (shape, text, solid, footage...).\nCameras, lights and audio-only layers can't join the grid.");
            return;
        }

        // Top layer in the stack = slot 1, and so on down.
        layers.sort(function (a, b) { return a.index - b.index; });

        app.beginUndoGroup("Create Radial Grid");
        try {
            var ctrlName = uniqueLayerName(comp, CTRL_BASE_NAME);

            var ctrl = comp.layers.addNull(comp.duration);
            ctrl.name = ctrlName;
            ctrl.label = 1; // red — easy to spot
            ctrl.moveToBeginning();
            ctrl.transform.position.setValue([comp.width / 2, comp.height / 2]);

            // Master controls, in display order.
            ensureControl(ctrl, "ADBE Slider Control", "Grid | Radius", Math.round(comp.height * 0.25));
            ensureControl(ctrl, "ADBE Slider Control", "Grid | Spread", layers.length);
            ensureControl(ctrl, "ADBE Angle Control",  "Grid | Rotation", 0);
            ensureControl(ctrl, "ADBE Slider Control", "Grid | Assemble", 100);
            ensureControl(ctrl, "ADBE Slider Control", "Transform | Scale", 100);
            ensureControl(ctrl, "ADBE Slider Control", "Transform | Opacity", 100);
            var orientName = addOrientationControl(ctrl);

            // Rig every layer.
            var posExpr = buildPosExpr(ctrlName);
            var rotExpr = buildRotExpr(ctrlName, orientName);
            var sclExpr = buildScaleExpr(ctrlName);
            var opaExpr = buildOpacityExpr(ctrlName);

            var rigged = 0;
            for (var k = 0; k < layers.length; k++) {
                var lyr = layers[k];
                var wasLocked = lyr.locked;
                if (wasLocked) lyr.locked = false;
                try {
                    ensureControl(lyr, "ADBE Slider Control", SLOT_SLIDER, k + 1);

                    var tf = lyr.property("ADBE Transform Group");
                    var posProp = tf.property("ADBE Position");
                    if (posProp.dimensionsSeparated) posProp.dimensionsSeparated = false;

                    posProp.expression = posExpr;
                    tf.property("ADBE Rotate Z").expression = rotExpr;
                    tf.property("ADBE Scale").expression = sclExpr;
                    tf.property("ADBE Opacity").expression = opaExpr;
                    rigged++;
                } catch (layerErr) {
                    // Skip problem layers, keep rigging the rest.
                } finally {
                    if (wasLocked) lyr.locked = true;
                }
            }

            if (statusText) {
                statusText.text = "\"" + ctrlName + "\" created — " + rigged + " layer(s) on the ring.";
            }
        } catch (err) {
            alert(SCRIPT_NAME + "\nSomething went wrong:\n" + err.toString());
        } finally {
            app.endUndoGroup();
        }
    }

    // ─────────────────────────── UI ────────────────────────────

    function buildUI(hostObj) {
        var pal = (hostObj instanceof Panel)
            ? hostObj
            : new Window("palette", SCRIPT_NAME, undefined, { resizeable: true });
        if (pal === null) return pal;

        var grp = pal.add("group");
        grp.orientation = "column";
        grp.alignChildren = ["fill", "top"];
        grp.margins = 12;
        grp.spacing = 8;

        var btn = grp.add("button", undefined, "Create Radial Grid");
        btn.helpTip = "Arranges the selected layers in a circle,\ndriven by a control null.";

        var status = grp.add("statictext", undefined, "Select layers, then click.", { truncate: "end" });
        status.alignment = ["fill", "top"];

        btn.onClick = function () {
            createRadialGrid(status);
        };

        pal.layout.layout(true);
        pal.onResizing = pal.onResize = function () { this.layout.resize(); };
        return pal;
    }

    var panel = buildUI(thisObj);
    if (panel instanceof Window) {
        panel.center();
        panel.show();
    }

})(this);
