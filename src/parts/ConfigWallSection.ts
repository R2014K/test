import * as THREE from 'three';
import { FrameConfig, WallSectionConfig } from '../3d/Types';
import AssetsLoader from '../3d/AssetsLoader';
import { WallSectionData } from '../configurator/Types';
import { loadJSON } from '../Utils';
import ConfigFrame from './ConfigFrame';
import { CSG } from 'three-csg-ts';

class ConfigWallSection extends THREE.Object3D {
    config?: WallSectionConfig;
    data: WallSectionData;

    materials: Map<string, THREE.Material> = new Map();
    objects: Map<string, THREE.Object3D> = new Map();

    sections: THREE.Object3D[] = [];
    sectionsCutted: THREE.Mesh[] = [];
    sectionsMesh: THREE.Mesh[] = [];
    sectionInvert: boolean[] = [];

    frames: Map<string, ConfigFrame> = new Map();

    length: number = 0;
    height: number = 0;
    depth: number = 0;
    queueCustomization?: string[];

    customizations: string[] = [];
    inited = false;

    constructor(data: WallSectionData){
        super();

        this.data = data;
    }

    init(config: WallSectionConfig, assets: AssetsLoader){
        if (this.inited) { 
            return; 
        }
        this.inited = true;
        config.materials?.forEach((material) => this.addMaterial(assets.createMaterial(material)));
        config.meshes?.forEach((mesh) => this.addObject(assets.createMesh(mesh)));
        config.objects?.forEach((obj) => this.addObject(assets.createObject(obj)));

        if (config.sections) {
            config.sections.forEach((section) => {
                const object = this.objects.get(section.object);
                if (!object) { return; }
                object.visible = false;
                this.add(object);
                this.sections.push(object);
                if (section.materialScaling) {
                    AssetsLoader.makeScalableObject(object);
                }
            });
        }

        this.config = config;
        if (this.queueCustomization) { this.setCustomizations(this.queueCustomization); }
        this.setSize(this.length, this.height, this.depth);
    }

    addMaterial(mat: THREE.Material) {
        if (!mat.name) { return; }

        this.materials.set(mat.name, mat);
    }

    addObject(obj?: THREE.Object3D){
        if (!obj || !obj.name) { return; }

        this.objects.set(obj.name, obj);
    }

    setSize(length: number, height: number, depth: number, scale: number = 0.001) {
        this.length = length;
        this.height = height;
        this.depth = depth;

        if (this.length === 0 || this.height === 0) {
            this.visible = false;
            return;
        } else {
            this.visible = true;
        }

        if (!this.config) { return; }

        const sectionsCSG: CSG[] = [];
        const sectionsGeom: THREE.BufferGeometry[] = [];

        //console.log(this.config, this.sections);

        for (let i = 0; i < this.sections.length; ++i) {
            const section = this.sections[i];
            const initial = this.config.sections![i].initial;
            const scaling = this.config.sections![i].materialScaling;
            const relative = this.config.sections![i].relative;
            const oversize = this.config.sections![i].oversize;

            if (relative) {
                if (relative.x) {
                    section.position.x = relative.x.a * length + relative.x.b;
                    section.position.x *= scale;
                }
                if (relative.y) {
                    section.position.y = relative.y.a * height + relative.y.b;
                    section.position.y *= scale;
                }
                if (relative.z) {
                    section.position.z = relative.z.a * depth + relative.z.b;
                    section.position.z *= scale;
                }
            }

            if (initial) {
                section.scale.x = initial.x === 0 ? 1 : length / initial.x;
                section.scale.y = initial.y === 0 ? 1 : height / initial.y;
                // not sure about this
                //part.scale.z = pc.initial.z === 0 ? 1 : depth / pc.initial.z;
                if (oversize) {
                    section.scale.x = initial.x === 0 ? 1 : (length - oversize.x) / initial.x;
                    section.scale.y = initial.y === 0 ? 1 : (height - oversize.y) / initial.y;
                    // not sure about this
                    //part.scale.z = pc.initial.z === 0 ? 1 : depth / pc.initial.z;
                }

                if (scaling) {
                    const materials = AssetsLoader.getMaterials(section);
                    materials.forEach((mat) => {
                        AssetsLoader.materialRepeat(mat, section.scale.x, section.scale.y);
                    });
                }
            }

            section.visible = true;
            //section.scale.x = initial.x === 0 ? 1 : this.length / initial.x;
            //section.scale.y = initial.y === 0 ? 1 : this.height / initial.y;
            ////section.scale.z = initial.z === 0 ? 1 : this.depth / initial.z;

            //if (scaling) {
            //    const materials = AssetsLoader.getMaterials(section);
            //    materials.forEach((mat) => {
            //        AssetsLoader.materialRepeat(mat, section.scale.x, section.scale.y); 
            //    });
            //}

            section.traverse((object) => {
                const mesh = object as THREE.Mesh;
                if (mesh.isMesh) {
                    if (this.sectionsMesh.indexOf(mesh) !== -1) { return; }
                    if (this.sectionsCutted.indexOf(mesh) !== -1) { return; }
                    this.sectionsMesh.push(object as THREE.Mesh);

                    const operation = this.config!.sections![i].csg;
                    switch (operation) {
                        case "union": 
                            this.sectionInvert.push(false);
                            break;
                        case "sub":
                        case "subtract":
                            this.sectionInvert.push(true);
                            break;
                        case "auto":
                        default:
                            this.sectionInvert.push(section.scale.x * section.scale.y * section.scale.z < 0);
                            break;
                    }
                }
            });

            section.updateWorldMatrix(true, true);
        }

        this.data.frame.forEach((fd) => {
            const frame = this.frames.get(fd.type);
            if (!frame) { return; }

            const use = (fd.size.min <= this.length && this.length <= fd.size.max);
            frame.visible = use;
            frame.setCustomizations(this.customizations);
            frame.setSize(this.length, this.height, this.depth);
            if (frame.cuts.size === 0) {
                return;
            }
            if (this.sectionsMesh.length === 0) { return; }
            frame.cuts.forEach((cut) => {
                let cutCSG: CSG | undefined;
                let cutGeom: THREE.BufferGeometry | undefined;
                cut.visible = false;
                cut.traverse((child) => {
                    if ((child as THREE.Mesh).isMesh) {
                        const cutMesh = child as THREE.Mesh;
                        cutMesh.updateWorldMatrix(true, true);
                        cutGeom = cutMesh.geometry.clone();
                        cutGeom.applyMatrix4(cutMesh.matrixWorld);
                        cutCSG = CSG.fromGeometry(cutGeom);
                    }
                });
                if (!cutCSG) { return; }
                if (sectionsCSG.length === 0) {
                    for (let i = 0; i < this.sectionsMesh.length; ++i) {
                        const geom = this.sectionsMesh[i].geometry.clone();
                        geom.applyMatrix4(this.sectionsMesh[i].matrixWorld);
                        sectionsGeom.push(geom);
                        sectionsCSG.push(CSG.fromGeometry(geom));
                    }
                }
                for (let i = 0; i < sectionsCSG.length; ++i) {
                    sectionsCSG[i] = this.sectionInvert[i] ? sectionsCSG[i].union(cutCSG) : sectionsCSG[i].subtract(cutCSG);
                }
                cutGeom?.dispose();
            });
        });

        for (let i = 0; i < sectionsCSG.length; ++i) {
            const mesh = this.sectionsMesh[i];
            mesh.visible = false;
            const mat = mesh.matrixWorld.clone();
            mat.invert();
            const geom = CSG.toGeometry(sectionsCSG[i], mesh.matrix);
            geom.applyMatrix4(mat);

            const cutted = this.sectionsCutted[i];
            if (cutted) {
                cutted.removeFromParent();
                cutted.geometry.dispose();
                this.sectionsCutted[i] = new THREE.Mesh(geom, mesh.material);
            } else {
                this.sectionsCutted.push(new THREE.Mesh(geom, mesh.material));
            }
            mesh.parent!.add(this.sectionsCutted[i]);
            sectionsGeom[i].dispose();
        }
    }

    setCustomizations(customizations: string[]){
        if (!this.config) { 
            this.queueCustomization = customizations;
            return; 
        }
        if (this.queueCustomization) { this.queueCustomization = undefined; }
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

                AssetsLoader.setMaterial(obj, mat);
            });
        });

        customizations.forEach((name: string) => {
            if (this.customizations.indexOf(name) !== -1) { return; }

            this.config!.customizations?.forEach((cc) => {
                if (cc.name !== name) { return; }

                const obj = this.objects.get(cc.object);
                const mat = this.materials.get(cc.material);
                if (!obj || !mat) { return; }

                AssetsLoader.setMaterial(obj, mat);
            });
        });

        this.customizations = customizations;
    }
}

export default ConfigWallSection;
