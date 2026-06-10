import {_decorator, Component, Camera, Label, Sprite, Node} from 'cc';
import {PlayableConfig} from "db://assets/scripts/parameter/config/PlayableConfig";
import {AudioContainer} from "db://assets/PLAGameFoundation/gameControl/utilities/AudioSystem/AudioContainer";
import {AudioService} from "db://assets/PLAGameFoundation/gameControl/utilities/AudioSystem/AudioService";
import {SignalBus} from "db://assets/PLAGameFoundation/signalBus";
import {ParametersReadySignal} from "db://assets/PlayableParamterTool/PlayableParameterUpdates";
import {WinView} from "db://assets/scripts/UI/WinView";
import {LoseView} from "db://assets/scripts/UI/LoseView";
import {
    replaceParameterAudioFromResources
} from "db://assets/PlayableParamterTool/utils/ParameterReplacedAssetsHandler";
import {LoadingView} from "db://assets/scripts/UI/LoadingView";
import {ParameterBinder} from "db://assets/PlayableParamterTool/parameter/ParameterBinder";
import {validateConfig} from "db://assets/PlayableParamterTool/parameter/ParameterValidation";

const {ccclass, property} = _decorator;

/**
 * Signal emitted when all async parameters (audio, sprite from base64) have been loaded
 */
export class AllAsyncParametersReadySignal {
    constructor() {}
}

/**
 * ParameterController - Main controller for playable parameters
 * Extends BaseParameterManager to handle SDK integration and parameter registration
 */
@ccclass('ParameterController')
export class ParameterController extends Component {
    private static _instance: ParameterController = null;

    public static get instance(): ParameterController {
        return this._instance;
    }

    @property(Camera)
    public mainCamera: Camera = null;

    @property(Node)
    public ctaButton: Node = null;

    @property(Label)
    public tutLabel: Label = null;

    @property(Sprite)
    public handTutSprite: Sprite = null;

    @property(Sprite)
    public logoSprite: Sprite = null;

    @property(LoadingView)
    public loadingView: LoadingView = null;

    @property(WinView)
    public winView: WinView = null;

    @property(LoseView)
    public loseView: LoseView = null;

    // Track pending audio async promises (sprite promises tracked by binder)
    private _audioUpdatePromises: Promise<void>[] = [];
    private binder = new ParameterBinder();

    onLoad() {
        ParameterController._instance = this;

        // Subscribe to ParametersReadySignal, then wait for async updates
        SignalBus.instance.subscribe(ParametersReadySignal, this.onParametersReady);
    }

    onDestroy() {
        SignalBus.instance.unsubscribe(ParametersReadySignal, this.onParametersReady);
    }

    /**
     * Called when sync parameters are ready
     * Waits for async parameters then fires AllAsyncParametersReadySignal
     */
    private onParametersReady = async (): Promise<void> => {
        const audioPromises = [...this._audioUpdatePromises];
        this._audioUpdatePromises = [];
        await Promise.all([
            this.binder.waitForAsync(),
            Promise.all(audioPromises),
        ]);
        SignalBus.instance.fire(new AllAsyncParametersReadySignal());
    }

    /**
     * Setup parameter update callbacks
     * Called by ParameterRegister.registerParameters()
     */
    public SetUpOnUpdate(): void {
        PlayableConfig.RedirectAfterClicks.onUpdate = () => {};

        PlayableConfig.MusicVolume.onUpdate = (data: typeof PlayableConfig.MusicVolume) => {
            AudioService.instance.setMusicVolume(data.default);
        };

        PlayableConfig.SxfVolume.onUpdate = (data: typeof PlayableConfig.SxfVolume) => {
            AudioService.instance.setSfxVolume(data.default);
        };

        // Composite params via binder
        this.binder
            .camera(PlayableConfig.MainCamera, () => this.mainCamera)
            .sprite(PlayableConfig.Logo, () => this.logoSprite)
            .button(PlayableConfig.CTA, () => this.ctaButton)
            .richText(PlayableConfig.TutText, () => this.tutLabel)
            .tutorialHand(PlayableConfig.HandTut, () => this.handTutSprite)
            .loadingScreen(PlayableConfig.Loading, () => this.loadingView ? {
                backgroundSprite: this.loadingView.backgroundSprite,
                iconSprite: this.loadingView.iconSprite,
                gameNameLabel: this.loadingView.gameNameLabel,
                fillBar: this.loadingView.FillBar,
                fillBarBg: this.loadingView.FillBarBg,
            } : null)
            .endCard(PlayableConfig.EndCardWin, () => this.winView)
            .endCard(PlayableConfig.EndCardLose, () => this.loseView);

        // Audio parameters - Update AudioContainer when audio params change
        this.setupAudioParamUpdates();

        // Validate config in debug builds only
        validateConfig(PlayableConfig);
    }

    /**
     * Setup audio parameter update callbacks
     * Automatically updates AudioContainer when audio params change
     * Auto-detects all audio params from PlayableConfig with category "Audio"
     */
    private setupAudioParamUpdates(): void {
        let audioParamCount = 0;

        // Auto-detect all audio params from PlayableConfig
        Object.entries(PlayableConfig).forEach(([key, param]) => {
            // Check if this is an audio parameter (category === "Audio")
            if (param.category === 'Audio') {
                // Extract audio name from key
                const audioName = key;
                // Setup onUpdate callback
                param.onUpdate = (updatedParam) => {
                    // Use replaceParameterAudioFromResources to handle removal marking and decoding
                    const promise = replaceParameterAudioFromResources(audioName, updatedParam)
                        .then(audioClip => {
                            if (audioClip && AudioContainer.instance) {
                                AudioContainer.instance.registerAudioClip(audioName, audioClip);
                            }
                        })
                        .catch(error => {
                            console.error(`[ParameterController] Failed to load ${audioName}:`, error);
                        });

                    this._audioUpdatePromises.push(promise);
                };

                audioParamCount++;
            }
        });
    }

}
