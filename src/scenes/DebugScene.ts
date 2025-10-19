import * as THREE from 'three';
import ConfigScene from './ConfigScene';
import DebugEnvironment from '../parts/DebugEnvironment';
import { EnvironmentConfig, SceneConfig } from '../3d/Types';
import { GUI } from 'three/examples/jsm/libs/lil-gui.module.min';
import App from '../3d/App';
import { degToRad } from '../Utils';
import { SceneEnvironment } from './SceneEnvironment';

export default class DebugScene extends ConfigScene {
    env?: DebugEnvironment;
    gui = new GUI();

    init(app: App): void {
        super.init(app);
        this.guiRenderer();
        this.guiAdditionalHDRi();
    }

    createHDRi(texture: THREE.Texture): void {
        super.createHDRi(texture);
        this.guiHDRi(texture);
    }

    createEnvironment(envConfig: EnvironmentConfig): void {
        this.env = new DebugEnvironment(this.gui);
        this.add(this.env);
        this.env.init(envConfig, this.app!.loader);

        if (this.houseConfig) {
            this.env.setHouse(this.houseConfig);
        }
    }

    setConfig(config: SceneConfig): void {
        super.setConfig(config);

        if (config.modelview) {
            const gui = this.gui.addFolder('Environment');
            gui.close();
            const degress = new THREE.Vector3();
            gui.add(degress, 'x').onChange((x) => {
                this.environmentRotation.x = degToRad(x);
            });
            gui.add(degress, 'y').onChange((y) => {
                this.environmentRotation.y = degToRad(y);
            });
            gui.add(degress, 'z').onChange((z) => {
                this.environmentRotation.z = degToRad(z);
            });
            //const envScene = new SceneEnvironment();
            //this.add(...envScene.children);
        }
    }

    guiHDRi(texture: THREE.Texture){
        const gui = this.gui.addFolder('HDRi');
        gui.close();
        gui.add({ hdri: true}, 'hdri').onChange((value) => {
            this.environment = value ? texture : null;
        });
        const colorSpaces = {
            NoColorSpace: THREE.NoColorSpace,
            SRGBColorSpace: THREE.SRGBColorSpace,
            LinearSRGBColorSpace: THREE.LinearSRGBColorSpace
        };
        gui.add(texture, 'colorSpace', colorSpaces).onChange(()=>{
            texture.needsUpdate = true;
        });
    }

    guiRenderer(){
        const gui = this.gui.addFolder('Renderer');
        gui.close();
        const renderer = this.app!.renderer;
        const toneMapping = {
            NoToneMapping: THREE.NoToneMapping,
            LinearToneMapping: THREE.LinearToneMapping,
            ReinhardToneMapping: THREE.ReinhardToneMapping,
            CineonToneMapping: THREE.CineonToneMapping,
            ACESFilmicToneMapping: THREE.ACESFilmicToneMapping,
            AgXToneMapping: THREE.AgXToneMapping,
            NeutralToneMapping: THREE.NeutralToneMapping,
            CustomToneMapping: THREE.CustomToneMapping
        };
        gui.add(renderer, 'toneMapping', toneMapping );
        gui.add(renderer, 'toneMappingExposure');
        const colorSpaces = {
            SRGBColorSpace: THREE.SRGBColorSpace,
            LinearSRGBColorSpace: THREE.LinearSRGBColorSpace
        };
        gui.add(renderer, 'outputColorSpace', colorSpaces);
    }

    guiAdditionalHDRi(){
        const assets = [
            {
                "name": "cedar_bridge_05k_warmingFilter",
                "url": "./assets/tmp/cedar_bridge_05k_warmingFilter.hdr"
            },
            {
                "name": "cedar_bridge_05k",
                "url": "./assets/tmp/cedar_bridge_05k.hdr"
            },
            {
                "name": "kloetzle_blei_05k",
                "url": "./assets/tmp/kloetzle_blei_05k.hdr"
            },
            {
                "name": "kloppenheim_02_05k",
                "url": "./assets/tmp/kloppenheim_02_05k.hdr"
            },
            {
                "name": "kloppenheim_03_05k",
                "url": "./assets/tmp/kloppenheim_03_05k.hdr"
            },
            {
                "name": "ruckenkreuz_05k",
                "url": "./assets/tmp/ruckenkreuz_05k.hdr"
            },
            {
                "name": "venice_sunset_05k",
                "url": "./assets/tmp/venice_sunset_05k.hdr"
            },
            {
                "name": "waterbuck_trail_05k",
                "url": "./assets/tmp/waterbuck_trail_05k.hdr"
            }
        ];

        this.app!.loader.add(assets);
        this.app!.loader.once("complete", ()=>{
            const list = {
                default: this.environment,
                cedar_bridge_05k_warmingFilter: this.app!.loader.hdris.get("cedar_bridge_05k_warmingFilter")!,
                cedar_bridge_05k: this.app!.loader.hdris.get("cedar_bridge_05k")!,
                kloetzle_blei_05k: this.app!.loader.hdris.get("kloetzle_blei_05k")!,
                kloppenheim_02_05k: this.app!.loader.hdris.get("kloppenheim_02_05k")!,
                kloppenheim_03_05k: this.app!.loader.hdris.get("kloppenheim_03_05k")!,
                ruckenkreuz_05k: this.app!.loader.hdris.get("ruckenkreuz_05k")!,
                venice_sunset_05k: this.app!.loader.hdris.get("venice_sunset_05k")!,
                waterbuck_trail_05k: this.app!.loader.hdris.get("waterbuck_trail_05k")!,
            };

            const gui = this.gui.addFolder('Env maps');
            gui.add(this, 'environment', list);
        });
    }
}
