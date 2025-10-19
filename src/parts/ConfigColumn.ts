import * as THREE from 'three';
import { ColumnConfig } from '../3d/Types';
import { Column, ColumnData } from '../configurator/Types';
import AssetsLoader from '../3d/AssetsLoader';

class ConfigColumn extends THREE.Object3D {
    config?: ColumnConfig;
    data: ColumnData;

    // TODO: Make ConfigObject because of repeating materials and objects properties
    materials: Map<string, THREE.Material> = new Map();
    objects: Map<string, THREE.Object3D> = new Map();

    parts: THREE.Object3D[] = [];

    width: number = 0;
    height: number = 0;

    inited = false;

    constructor(data: ColumnData) {
        super();
        
        this.data = data;
    }

    init(config: ColumnConfig, assets: AssetsLoader) {
        // if (this.inited) { return; }
        //
        // this.inited = true;
        // config.materials?.forEach((material) => this.addMaterial(assets.createMaterial(material)));
        // config.meshes?.forEach((mesh) => this.addObject(assets.createMesh(mesh)));
        // config.objects?.forEach((obj) => this.addObject(assets.createObject(obj)));
        //
        // config.parts.forEach((part) => {
        //     const object = this.objects.get(part.object);
        //     if (!object) { return; }
        //     object.visible = false;
        //     this.add(object);
        //     this.parts.push(object);
        //     if (part.materialScaling) {
        //         AssetsLoader.makeScalableObject(object);
        //     }
        // });
        //
        // this.config = config;
        // this.setSize(this.width, this.height);
    }

    addMaterial(mat: THREE.Material) {
        if (!mat.name) { return; }

        this.materials.set(mat.name, mat);
    }

    addObject(obj?: THREE.Object3D){
        if (!obj || !obj.name) { return; }

        this.objects.set(obj.name, obj);
    }

    setSize(width: number, height: number, scale: number = 0.001) {
        this.width = width;
        this.height = height;

        if (this.width === 0 || this.height === 0) {
            this.visible = false;
            return;
        } else {
            this.visible = true;
        }

        if (!this.config) {
            return;
        }

        // TODO: partUpdate() function
        // for (let i = 0; i < this.parts.length; ++i) {
        //     const part = this.parts[i];
        //     const config = this.config.parts[i];
        //
        //     if (config.relative) {
        //         if (config.relative.x) {
        //             part.position.x = config.relative.x.a * width + config.relative.x.b;
        //             part.position.x *= scale;
        //         }
        //         if (config.relative.y) {
        //             part.position.y = config.relative.y.a * height + config.relative.y.b;
        //             part.position.y *= scale;
        //         }
        //         if (config.relative.z) {
        //             part.position.z = config.relative.z.a * width + config.relative.z.b;
        //             part.position.z *= scale;
        //         }
        //     }
        //
        //     if (config.initial) {
        //         part.scale.x = config.initial.x === 0 ? 1 : width / config.initial.x;
        //         part.scale.y = config.initial.y === 0 ? 1 : height / config.initial.y;
        //         part.scale.z = config.initial.z === 0 ? 1 : width / config.initial.z;
        //
        //         if (config.oversize) {
        //             part.scale.x = config.initial.x === 0 ? 1 : (width - config.oversize.x) / config.initial.x;
        //             part.scale.y = config.initial.y === 0 ? 1 : (height - config.oversize.y) / config.initial.y;
        //             part.scale.z = config.initial.z === 0 ? 1 : (width - config.oversize.z) / config.initial.z;
        //         }
        //
        //         if (config.materialScaling) {
        //             const materials = AssetsLoader.getMaterials(part);
        //             materials.forEach((mat) => {
        //                 AssetsLoader.materialRepeat(mat, part.scale.x, part.scale.y);
        //             });
        //         }
        //     }
        //
        //     part.visible = true;
        // }
    }
}

export default ConfigColumn;
