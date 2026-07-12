# Layered 2D Demo

This demo is a dependency-free proof of the `add-character-visual-interactions` Skill's 2D route. It uses a fictional login page so no production authentication or API behavior is involved.

## Character layers

The inline Mochi Scout SVG contains independently addressable groups for:

1. Back glow and shadow
2. Left and right wings
3. Body and feet
4. Head and ears
5. Left and right pupils
6. Left and right eyelids
7. Foreground badge and facial details

Pointer position is normalized and clamped before it affects the head or pupils. Pupils use a faster damping response than the head. Blinking only transforms the eyelid layers; wing motion only transforms the wing layers.

## Behavior isolation

The character is decorative, marked `aria-hidden`, and has `pointer-events: none`. Its controller owns and releases its pointer listeners, resize observer, animation frame, media-query listener, and blink timers. The form has a separate submit handler and remains keyboard accessible.

## Asset provenance

The character artwork and favicon are original SVG assets created for this repository. The demo uses no external images, models, textures, fonts, or audio and is licensed under the repository's Apache-2.0 license.
