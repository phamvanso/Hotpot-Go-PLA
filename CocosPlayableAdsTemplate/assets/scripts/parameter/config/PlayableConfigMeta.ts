import { PlayableConfig } from "./PlayableConfig";

/**
 * ParameterMeta — sidecar AI-context description for a single PlayableConfig entry.
 *
 * Emitted into `playable-config.json` under `metadata.parameters[key]` so that
 * dashboard LLMs understand WHY/HOW each parameter is used (semantic role,
 * aliases used by non-technical users, value-shape hints, NL prompt examples).
 *
 * Authoring convention + length limits: `docs/parameter-metadata.md`.
 */
export type ParameterMeta = {
    description: string;
    aliases?: string[];
    aiHints?: string[];
    examples?: { prompt: string; changes: string[] }[];
};

/**
 * PlayableConfigMeta — Record<keyof typeof PlayableConfig, ParameterMeta>.
 *
 * Strict mapping: TS will error if a PlayableConfig key is missing or extra.
 */
export const PlayableConfigMeta: Record<keyof typeof PlayableConfig, ParameterMeta> = {
    MainCamera: {
        description: "The 3D scene camera that frames the gameplay. Controls how players see the playable.",
        aliases: ["camera", "view", "viewpoint", "perspective"],
        aiHints: [
            "position is 3D (x, y, z) in scene units; rotation is Euler degrees.",
            "Moving the camera further on z zooms out; rotating x tilts the view.",
        ],
        examples: [
            {prompt: "Pull the camera back a bit", changes: ["MainCamera.position.z = 10"]},
            {prompt: "Tilt the camera down 20 degrees", changes: ["MainCamera.rotation.x = -20"]},
        ],
    },

    RedirectAfterClicks: {
        description: "Optional early-CTA: after N in-game clicks the playable opens the store automatically.",
        aliases: ["redirect", "early redirect", "click trap", "auto redirect"],
        aiHints: [
            "active: false disables it entirely — the player only redirects via the CTA button.",
            "count is the number of taps before the redirect; 3–5 is the typical range.",
        ],
        examples: [
            {
                prompt: "Redirect to the store after 2 taps",
                changes: ["RedirectAfterClicks.active = true", "RedirectAfterClicks.count = 2"]
            },
            {prompt: "Disable the auto redirect", changes: ["RedirectAfterClicks.active = false"]},
        ],
    },

    MusicVolume: {
        description: "Background music loudness across the entire playable. 0 is silent, 1 is max.",
        aliases: ["BGM volume", "music level", "song loudness"],
        aiHints: [
            "Range 0..1 with 0.1 step.",
            "0 silences music; 0.4–0.6 is the typical balanced range.",
        ],
        examples: [
            {prompt: "Make the music half as loud", changes: ["MusicVolume = 0.25"]},
            {prompt: "Mute the background music", changes: ["MusicVolume = 0"]},
        ],
    },

    SxfVolume: {
        description: "Sound effects loudness for taps, wins, and gameplay cues. 0 is silent, 1 is max.",
        aliases: ["SFX volume", "sound effects", "sfx level"],
        aiHints: [
            "Range 0..1 with 0.1 step.",
            "Keep SFX a touch above music (e.g., 0.6 vs 0.4) so feedback cuts through.",
        ],
        examples: [
            {prompt: "Make sound effects louder", changes: ["SxfVolume = 0.8"]},
            {prompt: "Mute all sound effects", changes: ["SxfVolume = 0"]},
        ],
    },

    BGM: {
        description: "Background music track file name, looked up from resources/audio/. Empty string disables BGM.",
        aliases: ["background music", "song", "music track", "audio file"],
        aiHints: [
            "Value is a file name (no extension) under resources/audio/.",
            "Empty string disables music regardless of MusicVolume.",
        ],
        examples: [
            {prompt: "Use the upbeat track", changes: ["BGM = upbeat_loop"]},
            {prompt: "Turn off the music", changes: ["BGM = "]},
        ],
    },

    Logo: {
        description: "Optional brand logo sprite shown on-screen during gameplay.",
        aliases: ["brand logo", "company logo", "watermark"],
        aiHints: [
            "enable: false hides the logo completely.",
            "spriteFrame empty string means use the scene's default image.",
            "Position uses scene UI coordinates; negative y is toward the bottom.",
        ],
        examples: [
            {prompt: "Show the logo", changes: ["Logo.enable = true"]},
            {prompt: "Move the logo to the top", changes: ["Logo.position.y = 800"]},
        ],
    },

    CTA: {
        description: "The primary install button shown during gameplay. Tapping it redirects to the app store.",
        aliases: ["install button", "main button", "play now button", "cta button"],
        aiHints: [
            "spriteColor is the button tint; default brand orange #FF5500.",
            "string is the label text — keep it under ~14 characters so it doesn't wrap.",
            "labelColor + fontSize control the text appearance.",
        ],
        examples: [
            {
                prompt: "Make the install button green and say Get App",
                changes: ["CTA.spriteColor = #2ECC71", "CTA.string = Get App"]
            },
            {prompt: "Hide the in-game CTA", changes: ["CTA.enable = false"]},
            {prompt: "Use a bigger button label", changes: ["CTA.fontSize = 44"]},
        ],
    },

    TutText: {
        description: "Tutorial instruction text shown at the start of the playable. Fades out after a delay.",
        aliases: ["tutorial text", "instruction", "tip", "hint label"],
        aiHints: [
            "string supports plain text; keep it short and imperative.",
            "autoHideDelay is seconds before the text fades; entranceAnimation.preset controls how it appears.",
        ],
        examples: [
            {prompt: "Change the tutorial text to 'Swipe to slice!'", changes: ["TutText.string = Swipe to slice!"]},
            {prompt: "Show the tutorial text longer", changes: ["TutText.autoHideDelay = 6"]},
        ],
    },

    HandTut: {
        description: "Animated hand pointer that demonstrates the core interaction during the tutorial.",
        aliases: ["tutorial hand", "pointer", "finger hint", "hand cue"],
        aiHints: [
            "animation.preset is the hand motion ('tap', 'swipe', etc.); loop: true keeps it animating.",
            "Position is where the hand appears; align it with the action the player should take.",
        ],
        examples: [
            {prompt: "Hide the tutorial hand", changes: ["HandTut.enable = false"]},
            {prompt: "Use a swipe animation", changes: ["HandTut.animation.preset = swipe"]},
        ],
    },

    Loading: {
        description: "First screen the player sees while assets load. Contains background color, icon, game name, and progress bar.",
        aliases: ["loading screen", "preloader", "splash screen", "intro screen"],
        aiHints: [
            "backgroundColor sets the screen tint; icon and gameName are nested fields.",
            "progressBar.fillColor is the moving bar color; progressBar.backgroundColor is the track.",
            "enable: false skips the loading screen entirely (the playable jumps straight to FTUE).",
        ],
        examples: [
            {prompt: "Make the loading screen black", changes: ["Loading.backgroundColor = #000000"]},
            {prompt: "Change the game name to 'Slice Pro'", changes: ["Loading.gameName.string = Slice Pro"]},
        ],
    },

    EndCardWin: {
        description: "The result screen shown after the player wins, with a title and CTA button to install.",
        aliases: ["win screen", "victory screen", "win end card", "result screen"],
        aiHints: [
            "title.string is the headline (default 'You Win!'); title.labelColor controls its color.",
            "ctaButton mirrors the gameplay CTA — same spriteColor / string / labelColor fields.",
            "entranceAnimation.preset controls how the card appears (slideUp, fadeIn, scaleIn, etc.).",
        ],
        examples: [
            {prompt: "Change the win title to 'Awesome!'", changes: ["EndCardWin.title.string = Awesome!"]},
            {prompt: "Use a fade-in for the win end card", changes: ["EndCardWin.entranceAnimation.preset = fadeIn"]},
            {
                prompt: "Make the win CTA say 'Play Full Version'",
                changes: ["EndCardWin.ctaButton.string = Play Full Version"]
            },
        ],
    },
    EndCardLose: {
        description: "",
        aliases: [],
        aiHints: [],
        examples: []
    }
};
