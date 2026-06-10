import {_decorator, Component, Node} from 'cc';
import {ParameterRegister} from "./ParameterRegister";
import {BaseParameterManager} from "db://assets/PlayableParamterTool/base/BaseParameterManager";
import {Vsdk} from "db://assets/PlayableParamterTool/sdk/voodoo";
import {PlayableConfigProvider} from "db://assets/PlayableParamterTool/config/PlayableConfigProvider";
import {PlayableConfig, CURRENT_SDK} from "./config/PlayableConfig";
import {PlayableConfigMeta} from "./config/PlayableConfigMeta";
import {DetectPlatform} from "db://assets/PLAGameFoundation/gameControl/utilities/handler/detectPlatform";
import {Constant} from "../constant/constant";

const {ccclass, executeInEditMode} = _decorator;

@ccclass('ParameterManager')
// @executeInEditMode(true)
export class ParameterManager extends BaseParameterManager<ParameterRegister> {
  protected createParameterRegister(): ParameterRegister {
    // === DEPENDENCY INJECTION ===

    // 1. Inject store links vào PLAGameFoundation
    DetectPlatform.setStoreLinks({
      android: Constant.STORE_LINK.ANDROID_LINK,
      ios: Constant.STORE_LINK.IOS_LINK
    });

    // 2. Inject PlayableConfig vào PlayableParamterTool
    PlayableConfigProvider.initialize(PlayableConfig, PlayableConfigMeta, CURRENT_SDK);

    return new ParameterRegister();
  }

  public static redirect() {
    Vsdk.vsdk.redirectToInstallPage();
  }
}
