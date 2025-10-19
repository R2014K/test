import * as THREE from 'three';
import AssetsLoader from '../3d/AssetsLoader';
import { EnvironmentConfig } from '../3d/Types';
import ConfigEnvironment from './ConfigEnvironment';
import { GUI } from 'three/examples/jsm/libs/lil-gui.module.min';

class DebugEnvironment extends ConfigEnvironment {
    helpers: Map<string, 
        THREE.DirectionalLightHelper |
        THREE.HemisphereLightHelper |
        THREE.PointLightHelper |
        THREE.SpotLightHelper
        > = new Map();
    gui: GUI;

    constructor(gui: GUI) {
        super();

        this.gui = gui;
    }

    init(config: EnvironmentConfig, assets: AssetsLoader): void {
        super.init(config, assets);
        
        this.setupGui();
    }

    addLight(light: THREE.Light): void {
        super.addLight(light);

         if ((light as THREE.DirectionalLight).isDirectionalLight) {
            const helper = new THREE.DirectionalLightHelper(light as THREE.DirectionalLight, 1, 0xff0000);
            this.helpers.set(light.name, helper);
        }
         if ((light as THREE.HemisphereLight).isHemisphereLight) {
            const helper = new THREE.HemisphereLightHelper(light as THREE.HemisphereLight, 1, 0x00ff00);
            this.helpers.set(light.name, helper);
        }
         if ((light as THREE.PointLight).isPointLight) {
            const helper = new THREE.PointLightHelper(light as THREE.PointLight, 1, 0x0000ff);
            this.helpers.set(light.name, helper);
        }
         if ((light as THREE.SpotLight).isSpotLight) {
            const helper = new THREE.SpotLightHelper(light as THREE.SpotLight, 0x000000);
            this.helpers.set(light.name, helper);
        }
        if (this.helpers.has(light.name)){
            this.add(this.helpers.get(light.name)!);
        }
    }

    setupGui(){
        const gui = this.gui.addFolder('lighs');
        gui.close();
        this.lights.forEach(
            (light, key) => {
                const folder = gui.addFolder(light.name);
                folder.add(light, 'visible').onChange((value: boolean) => {
                    this.helpers.get(light.name)!.visible = value;
                });
                folder.add(light, 'intensity');
                const position = folder.addFolder('position');
                position.add(light.position, 'x');
                position.add(light.position, 'y');
                position.add(light.position, 'z');
                position.close();
                folder.close();
            }
        );
    }

}

export default DebugEnvironment;
