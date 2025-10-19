import * as THREE from 'three';
import { FrameConfig } from '../3d/Types';
import AssetsLoader from '../3d/AssetsLoader';

class ConfigFrame extends THREE.Object3D {
    config?: FrameConfig;

    materials: Map<string, THREE.Material> = new Map();
    objects: Map<string, THREE.Object3D> = new Map();
    parts: Map<string, THREE.Object3D> = new Map();
    cuts: Map<string, THREE.Object3D> = new Map();
    length: number = 0;
    height: number = 0;
    depth: number = 0;
    /** Current active customizations */
    customizations: string[] = [];

    init(config: FrameConfig, assets: AssetsLoader){
        config.materials?.forEach((material) => this.addMaterial(assets.createMaterial(material)));
        config.meshes?.forEach((mesh) => this.addObject(assets.createMesh(mesh)));
        config.objects?.forEach((obj) => this.addObject(assets.createObject(obj)));

        config.parts.forEach((pc) => {
            const obj = this.objects.get(pc.object);
            if (!obj) { return; }
            const part = new THREE.Object3D();
            part.add(obj);
            this.add(part);
            this.parts.set(pc.object, part);
            if (pc.materialScaling) {
                AssetsLoader.makeScalableObject(part);
            }
        });

        config.cuts?.forEach((cc) => {
            const obj = this.objects.get(cc.object);
            if (!obj) { return; }
            const cut = new THREE.Object3D();
            //cut.visible = false;
            cut.add(obj);
            this.add(cut);
            this.cuts.set(cc.object, cut);
        });

        this.config = config;
    }

    addMaterial(mat: THREE.Material) {
        if (!mat.name) { return; }

        this.materials.set(mat.name, mat);
    }

    addObject(obj?: THREE.Object3D) {
        if (!obj || !obj.name) { return; }

        this.objects.set(obj.name, obj);
    }

    /**
     * Resize frame element by section size
     * @param {number} length - length of section
     * @param {number} height - height of section
     * @param {number} depth - depth size of wall (basically - column size)
     */
    setSize(length: number, height: number, depth: number){
        this.length = length;
        this.height = height;
        this.depth = depth;

        if (!this.config) { return; }

        this.config.parts.forEach((pc) => {
            let part = this.parts.get(pc.object);
            if (!part) {
                return; 
            }

            if (pc.relative) {
                if (pc.relative.x) {
                    part.position.x = pc.relative.x.a * length + pc.relative.x.b;
                    part.position.x *= 0.001;
                }
                if (pc.relative.y) {
                    part.position.y = pc.relative.y.a * height + pc.relative.y.b;
                    part.position.y *= 0.001;
                }
                if (pc.relative.z) {
                    part.position.z = pc.relative.z.a * depth + pc.relative.z.b;
                    part.position.z *= 0.001;
                }
            }

            if (pc.scaling && pc.initial) {
                part.scale.x = pc.initial.x === 0 ? 1 : length / pc.initial.x;
                part.scale.y = pc.initial.y === 0 ? 1 : height / pc.initial.y;
                // not sure about this
                //part.scale.z = pc.initial.z === 0 ? 1 : depth / pc.initial.z;
                if (pc.oversize) {
                    part.scale.x = pc.initial.x === 0 ? 1 : (length - pc.oversize.x) / pc.initial.x;
                    part.scale.y = pc.initial.y === 0 ? 1 : (height - pc.oversize.y) / pc.initial.y;
                    // not sure about this
                    //part.scale.z = pc.initial.z === 0 ? 1 : depth / pc.initial.z;
                }

                if (pc.materialScaling) {
                    const materials = AssetsLoader.getMaterials(part);
                    materials.forEach((mat) => {
                        AssetsLoader.materialRepeat(mat, part.scale.x, part.scale.y);
                    });
                }
            }
        });

        this.config.cuts?.forEach((cc) => {
            let cut = this.cuts.get(cc.object);
            if (!cut) {
                return;
            }
            if (cc.relative) {
                if (cc.relative.x) {
                    cut.position.x = cc.relative.x.a * length + cc.relative.x.b;
                    cut.position.x *= 0.001;
                }
                if (cc.relative.y) {
                    cut.position.y = cc.relative.y.a * height + cc.relative.y.b;
                    cut.position.y *= 0.001;
                }
            }

            if (cc.scaling && cc.initial) {
                cut.scale.x = cc.initial.x === 0 ? 1 : length / cc.initial.x;
                cut.scale.y = cc.initial.y === 0 ? 1 : height / cc.initial.y;
            }
        });
    }

    setCustomizations(customizations: string[]){
        if (!this.config) { return; }
        /** Remove unused */
        this.customizations.forEach((name: string) => {
            if (customizations.indexOf(name) !== -1) { return; }
            
            this.config!.customizations?.forEach((cc) => {
                if (cc.name !== name) { return; }

                const matName = this.config!.objects?.find((oc) => oc.name === cc.object)?.material;
                if (!matName) { return; }
                
                const obj = this.objects.get(cc.object);
                const mat = this.materials.get(matName);
                if (!obj || !mat) { return; }

                const config = this.config!.parts.find((pc) => pc.object === cc.object);
                if (config?.materialScaling) {
                    const smat = AssetsLoader.makeScalableMaterial(mat);
                    AssetsLoader.materialRepeat(smat, obj.scale.x, obj.scale.y);
                    AssetsLoader.setMaterial(obj, smat);
                } else {
                    AssetsLoader.setMaterial(obj, mat);
                }
            });
        });

        customizations.forEach((name: string) => {
            if (this.customizations.indexOf(name) !== -1) { return; }

            this.config!.customizations?.forEach((cc) => {
                if (cc.name !== name) { return; }

                const obj = this.objects.get(cc.object);
                const mat = this.materials.get(cc.material);
                if (!obj || !mat) { return; }

                const config = this.config!.parts.find((pc) => pc.object === cc.object);
                if (config?.materialScaling) {
                    const smat = AssetsLoader.makeScalableMaterial(mat);
                    AssetsLoader.materialRepeat(smat, obj.scale.x, obj.scale.y);
                    AssetsLoader.setMaterial(obj, smat);
                } else {
                    AssetsLoader.setMaterial(obj, mat);
                }
            });
        });

        this.customizations = customizations;
    }
}

export default ConfigFrame;
