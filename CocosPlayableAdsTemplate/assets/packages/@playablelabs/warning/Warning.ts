import { _decorator, Component, Sprite, tween, Color, Tween, CCInteger, CCFloat, Widget, view, UITransform, screen, Node } from 'cc';

const { ccclass, property, executeInEditMode, requireComponent } = _decorator;

/**
 * Warning component that displays a pulsing colored overlay
 * Can be customized via editor properties for different warning types
 * Standalone - no external dependencies
 */
@ccclass('Warning')
@executeInEditMode(true)
@requireComponent(Widget)
@requireComponent(Sprite)
export class Warning extends Component {

    public static instance: Warning = null;

    @property({ tooltip: 'Warning color in hex format (e.g., #FFFFFF for white)' })
    public warningColor: Color = new Color(255, 255, 255, 255);

    @property({ type: CCInteger, tooltip: 'Maximum alpha value during pulse (1-255)', range: [1, 255, 1] })
    public maxAlpha: number = 150;

    @property({ type: CCFloat, tooltip: 'Duration in seconds for each fade cycle (in/out)', min: 0.1 })
    public fadeDuration: number = 0.5;

    private sprite: Sprite | null = null;
    private currentTween: Tween<{ a: number }> | null = null;
    private fadeOutTween: Tween<{ a: number }> | null = null;
    private transparentColor: Color = null;
    private workingColor: Color = null;

    // Screen resolution fields
    private widget: Widget = null!;
    private uiTransform: UITransform = null!;
    private designAspectRatio = 0;

    onLoad() {
        if (Warning.instance && Warning.instance !== this) {
            console.warn('[Warning] Multiple instances detected. Replacing previous instance.');
        }
        Warning.instance = this;
        this.ensureValidConfig();
        this.sprite = this.getComponent(Sprite);
        this.transparentColor = new Color(this.warningColor.r, this.warningColor.g, this.warningColor.b, 0);
        this.workingColor = new Color(this.warningColor.r, this.warningColor.g, this.warningColor.b, 0);
        this.resetSpriteColor();

        // Screen resolution setup
        this.widget = this.getComponent(Widget)!;
        this.uiTransform = this.getComponent(UITransform)!;
        this.assignWidget();
        this.initAspectRatio();
    }

    onValidate(): void {
        this.ensureValidConfig();
    }

    public static getInstance(): Warning | null {
        return Warning.instance;
    }

    public get isAnimating(): boolean {
        return !!this.currentTween;
    }

    private ensureValidConfig(): void {
        this.maxAlpha = Math.min(255, Math.max(1, Math.floor(this.maxAlpha)));
        this.fadeDuration = Math.max(0.05, this.fadeDuration);
    }

    private assignWidget(): void {
        if (!this.widget) return;
        Object.assign(this.widget, {
            isAlignLeft: true,
            isAlignRight: true,
            isAlignTop: true,
            isAlignBottom: true,
            left: 0,
            right: 0,
            top: 0,
            bottom: 0,
        });
    }

    private initAspectRatio(): void {
        const designSize = view.getDesignResolutionSize();
        if (designSize.height <= 0) {
            return;
        }
        this.designAspectRatio = designSize.width / designSize.height;
        this.resizeToFullScreen();
    }

    private resizeToFullScreen(): void {
        if (!this.widget || !this.uiTransform) return;

        const frameSize = screen.windowSize;
        if (frameSize.height <= 0 || this.designAspectRatio <= 0) {
            return;
        }
        const frameAspectRatio = frameSize.width / frameSize.height;

        this.widget.left = this.widget.right = this.widget.top = this.widget.bottom = null;

        if (frameAspectRatio > this.designAspectRatio) {
            this.uiTransform.height = view.getDesignResolutionSize().height;
            this.uiTransform.width = this.uiTransform.height * frameAspectRatio;
        } else {
            this.uiTransform.width = view.getDesignResolutionSize().width;
            this.uiTransform.height = this.uiTransform.width / frameAspectRatio;
        }

        this.widget.left = this.widget.right = this.widget.top = this.widget.bottom = 0;
    }

    /**
     * Starts the warning animation with a pulsing effect
     * Does nothing if animation is already running
     */
    public startWarningAnimation(): void {
        if (this.currentTween || !this.sprite) {
            return;
        }
        if (this.fadeOutTween) {
            this.fadeOutTween.stop();
            this.fadeOutTween = null;
        }

        const alphaObj = { a: 0 };
        const safeMaxAlpha = this.maxAlpha;
        const baseColor = this.workingColor;
        baseColor.r = this.warningColor.r;
        baseColor.g = this.warningColor.g;
        baseColor.b = this.warningColor.b;
        baseColor.a = 0;

        this.currentTween = tween(alphaObj)
            .to(this.fadeDuration, { a: safeMaxAlpha }, {
                onUpdate: () => this.updateSpriteAlpha(baseColor, alphaObj.a)
            })
            .to(this.fadeDuration, { a: 0 }, {
                onUpdate: () => this.updateSpriteAlpha(baseColor, alphaObj.a)
            })
            .union()
            .repeatForever()
            .start();
    }

    /**
     * Stops the warning animation
     * @param force If true, stops immediately. If false, completes current cycle
     */
    public stopWarningAnimation(force: boolean = false): void {
        if (!this.currentTween && !this.fadeOutTween) {
            return;
        }

        if (this.currentTween) {
            this.currentTween.stop();
            this.currentTween = null;
        }
        if (this.fadeOutTween) {
            this.fadeOutTween.stop();
            this.fadeOutTween = null;
        }

        if (force) {
            this.resetSpriteColor();
        } else {
            // Animate back to transparent smoothly
            if (this.sprite) {
                const currentAlpha = this.sprite.color.a;
                if (currentAlpha > 0) {
                    const fadeOutObj = { a: currentAlpha };
                    const safeMaxAlpha = Math.max(1, this.maxAlpha);
                    const baseColor = this.workingColor;
                    baseColor.r = this.warningColor.r;
                    baseColor.g = this.warningColor.g;
                    baseColor.b = this.warningColor.b;
                    baseColor.a = 0;

                    this.fadeOutTween = tween(fadeOutObj)
                        .to(this.fadeDuration * (currentAlpha / safeMaxAlpha), { a: 0 }, {
                            onUpdate: () => this.updateSpriteAlpha(baseColor, fadeOutObj.a)
                        })
                        .call(() => {
                            this.fadeOutTween = null;
                        })
                        .start();
                } else {
                    this.resetSpriteColor();
                }
            }
        }
    }

    /**
     * Updates the warning color dynamically (useful for different warning types)
     * @param color Color object or hex color
     */
    public setWarningColor(color: Color): void {
        this.warningColor = color;
        this.transparentColor = new Color(color.r, color.g, color.b, 0);

        if (!this.currentTween) {
            this.resetSpriteColor();
            return;
        }
        if (this.sprite) {
            const nextColor = this.sprite.color;
            this.sprite.color = new Color(color.r, color.g, color.b, nextColor.a);
        }
    }

    /**
     * Updates sprite alpha value
     */
    private updateSpriteAlpha(base: Color, alpha: number): void {
        if (this.sprite) {
            base.a = Math.max(0, Math.min(255, alpha));
            this.sprite.color = base;
        }
    }

    /**
     * Resets sprite to transparent color
     */
    private resetSpriteColor(): void {
        if (this.sprite && this.transparentColor) {
            this.sprite.color = this.transparentColor;
        }
    }

    onEnable(): void {
        this.node.on(Node.EventType.SIZE_CHANGED, this.resizeToFullScreen, this);
    }

    onDisable(): void {
        this.node.off(Node.EventType.SIZE_CHANGED, this.resizeToFullScreen, this);
        this.stopWarningAnimation(true);
    }

    onDestroy(): void {
        if (this.currentTween) {
            this.currentTween.stop();
            this.currentTween = null;
        }
        if (this.fadeOutTween) {
            this.fadeOutTween.stop();
            this.fadeOutTween = null;
        }
        if (Warning.instance === this) {
            Warning.instance = null;
        }
    }
}
