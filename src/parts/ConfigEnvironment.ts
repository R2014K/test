import * as THREE from 'three';
import { EnvironmentConfig } from '../3d/Types';
import AssetsLoader from '../3d/AssetsLoader';
import { House } from '../configurator/Types';

class ConfigEnvironment extends THREE.Object3D {
    lights: Map<string, THREE.Light> = new Map();
    objects: Map<string, THREE.Object3D> = new Map();

    config?: EnvironmentConfig;

    
    init(config: EnvironmentConfig, assets: AssetsLoader){
        config.materials?.forEach((material) => assets.createMaterial(material));
        config.lights?.forEach((light) => this.addLight(assets.createLight(light)));
        config.meshes?.forEach((mesh) => this.addObject(assets.createMesh(mesh)));
        config.objects?.forEach((obj) => this.addObject(assets.createObject(obj)));

        this.config = config;
    }

    addLight(light: THREE.Light){
        if (!light.name) { light.name = `light${this.lights.size}`; }

        this.lights.set(light.name, light);
        this.add(light);
    }

    addObject(obj: THREE.Object3D){
        if (!obj.name) { obj.name = `object${this.objects.size}`; }

        this.objects.set(obj.name, obj);
        this.add(obj);
    }

    /** Apply house config to this environment scene */
    setHouse(house: House, scale = 0.001) {
        if (!this.config) { return; }
    }
}

export default ConfigEnvironment;
