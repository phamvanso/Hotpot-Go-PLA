import {SdkType} from "db://assets/PlayableParamterTool/GameConfig";
import {
    AudioParameter, BooleanParameter, NumberParameter, ObjectParameter, RangeParameter,
} from "db://assets/PlayableParamterTool/parameter/BaseParameter";
import {
    ButtonParameter,
    CameraParameter,
    RedirectParameter,
    SpriteParameter,
} from "db://assets/PlayableParamterTool/parameter/NodeComposites";
import {
    TutorialHandParameter, RichTextParameter, EndCardParameter, LoadingScreenParameter
} from "db://assets/PlayableParamterTool/parameter/PLAComposites";

export const CURRENT_SDK = SdkType.THE_ONE;

/**
 * parameter Categories
 */
const Categories = {
    Default: "Default",
    Audio: "Audio",
    GamePlayUI: "GamePlayUI",
    CTA: "CTA",
    Logo: "Logo",
    Tutorial: "Tutorial",
    Loading: "Loading",
    EndCardWin: "EndCard Win",
    EndCardLose: "EndCard Lose",
};

/**
 * PlayableConfig - Configuration parameters for Liquid Jam Playable Ad
 *
 * AI-context sidecar (descriptions, aliases, aiHints, examples) lives in the
 * co-located `PlayableConfigMeta.ts`. Populate it via `/pla:gen-metadata`.
 */
export const PlayableConfig = {
    MainCamera: new ObjectParameter<CameraParameter>("Camera", new CameraParameter({
        rotation: {x: 0, y: 0, z: 0},
        position: {x: 0, y: 0, z: 0},
    }), Categories.Default),

    RedirectAfterClicks: new ObjectParameter<RedirectParameter>("Redirect After Clicks", new RedirectParameter(
        new BooleanParameter("Active", false),
        new NumberParameter("Count", 3)
    ), Categories.Default),

    MusicVolume: new RangeParameter("Music Volume", 0.5, {min: 0, max: 1, step: 0.1}, Categories.Default),
    SxfVolume: new RangeParameter("SFX Volume", 0.5, {min: 0, max: 1, step: 0.1}, Categories.Default),
    BGM: new AudioParameter("Background Music", "", Categories.Audio),

    // Logo
    Logo: new ObjectParameter<SpriteParameter>("Logo", new SpriteParameter({
        enable: false,
        position: {x: -416.949, y: -771.667},
        contentSize: {x: 150, y: 150},
        spriteColor: "#FFFFFF",
        spriteFrame: "",
    }), Categories.Logo),

    // CTA Button (ButtonParameter = SpriteParameter + label fields with prefix)
    CTA: new ObjectParameter<ButtonParameter>("CTA Button", new ButtonParameter({
        enable: true,
        position: {x: 0, y: -300},
        spriteColor: "#FF5500",
        spriteFrame: "",
        string: "Install Now",
        labelColor: "#FFFFFF",
        fontSize: 36,
    }), Categories.CTA),

    // Tutorial Text (RichTextParameter with entrance animation)
    TutText: new ObjectParameter<RichTextParameter>("Tutorial Text", new RichTextParameter({
        enable: true,
        position: {x: 0, y: 200},
        string: "Tap to play!",
        labelColor: "#FFFFFF",
        fontSize: 32,
        entranceAnimation: { preset: 'fadeIn', delay: 0.5 },
        autoHideDelay: 3,
    }), Categories.Tutorial),

    // Hand Tutorial (TutorialHandParameter with animation preset)
    HandTut: new ObjectParameter<TutorialHandParameter>("Hand Tutorial", new TutorialHandParameter({
        enable: true,
        position: {x: 0, y: 0},
        contentSize: {x: 200, y: 200},
        spriteColor: "#FFFFFF",
        spriteFrame: "",
        animation: { preset: 'tap', speed: 1.0, loop: true, loopInterval: 1.5 },
    }), Categories.Tutorial),

    // Loading Screen (grouped composite)
    Loading: new ObjectParameter<LoadingScreenParameter>("Loading Screen", new LoadingScreenParameter({
        enable: true,
        backgroundColor: "#4A9FF8",
        icon: { enable: true, position: {x: 0, y: 120}, contentSize: {x: 200, y: 200}, spriteFrame: "" },
        gameName: { enable: true, position: {x: 0, y: 319.224}, string: "Game", labelColor: "#FFFFFF", fontSize: 60 },
        progressBar: {
            fillColor: "#FFFFFF",
            backgroundColor: "#333333",
        },
    }), Categories.Loading),

    // Win EndCard (grouped composite)
    EndCardWin: new ObjectParameter<EndCardParameter>("Win EndCard", new EndCardParameter({
        enable: true,
        background: { enable: true, spriteFrame: "", spriteColor: "#000000CC" },
        title: { enable: true, string: "You Win!", labelColor: "#FFD700", fontSize: 48,
                 entranceAnimation: { preset: 'scaleIn' } },
        ctaButton: { enable: true, position: {x: 0, y: -666}, spriteColor: "#FFFFFF", spriteFrame: "",
                     string: "Continue", labelColor: "#FFFFFF", fontSize: 40 },
        entranceAnimation: { preset: 'slideUp', speed: 1.2 },
    }), Categories.EndCardWin),

    // Lose EndCard (grouped composite)
    EndCardLose: new ObjectParameter<EndCardParameter>("Lose EndCard", new EndCardParameter({
        enable: true,
        background: { enable: true, spriteFrame: "", spriteColor: "#000000CC" },
        title: { enable: true, string: "Try Again!", labelColor: "#FF4444", fontSize: 48 },
        ctaButton: { enable: true, position: {x: 0, y: -666}, spriteColor: "#FFFFFF", spriteFrame: "",
                     string: "Retry", labelColor: "#FFFFFF", fontSize: 40 },
        entranceAnimation: { preset: 'fadeIn' },
    }), Categories.EndCardLose),
};
