import * as THREE from 'three';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader';
import EventEmitter from "eventemitter3";
import { LightSourceConfig, MaterialConfig, MeshConfig, ObjectConfig } from './Types';
import { degToRad, parseColor } from '../Utils';
import App from './App';

/**
 * Definition for asset (no matter which one)
 */
export type AssetDefinition = {
    /** Asset name to use in renderer */
    name: string;
    /** Path to asset with extension */
    url: string;
};

/**
 * Assets loader class
 */
export default class AssetsLoader extends EventEmitter {
    /** Loaded models */
    readonly models: Map<string, THREE.Group> = new Map();
    /** Loaded textures */
    readonly textures: Map<string, THREE.Texture> = new Map();
    /** Created materials */
    readonly materials: Map<string, THREE.Material> = new Map();
    /** */
    readonly hdris: Map<string, THREE.Texture> = new Map();

    /** Current queue of assets to load */
    queue: AssetDefinition[] = [];
    /** List of loader for each type of asset */
    loaders: Map<string, THREE.Loader> = new Map();

    /** Is assets loader currently load */
    loading: boolean = false;

    app: App;

    /**
     * Create new assets loader
     */
    constructor(app: App){
        super();

        this.app = app;
        //this.pmremGenerator = new THREE.PMREMGenerator(app.renderer);

        this.loaders.set('obj', new OBJLoader());
        this.loaders.set('texture', new THREE.TextureLoader());
        this.loaders.set('gltf', new GLTFLoader());

        this.loaders.set('hdri', new RGBELoader());
    }

    /**
     * Add asset(s) to the queue
     *
     * @param {AssetDefinition | AssetDefinition[]} asset - asset(s) to add to the queue
     */
    add(asset: AssetDefinition | AssetDefinition[]){
        if (Array.isArray(asset)) {
            this.queue.push(...asset);
        } else {
            this.queue.push(asset);
        }
    }

    /**
     * Check, if asset is already loaded
     *
     * @param {AssetDefinition} asset - asset to check
     *
     * @returns {boolean} - true, if asset already loaded
     */
    isLoaded(asset: AssetDefinition): boolean {
        if (isModelFile(asset.url) !== ModelFormat.NULL) {
            return this.models.has(asset.url);
        }
        if (isImageFile(asset.url) !== ImageFormat.NULL) {
            return this.textures.has(asset.url);
        }
        if (isHDRiFile(asset.url) !== HDRiFormat.NULL) {
            return this.hdris.has(asset.url);
        }
        return false;
    }

    /**
     * Start load all assets in queue
     */
    load(){
        if (this.loading) { return; }

        this.loadNext();
    }

    /**
     * Load next asset in queue
     */
    loadNext(){
        const asset = this.queue.shift();
        if (asset) {
            if (!this.loading) {
                this.emit("start");
            }
            this.loading = true;
            this.loadAsset(asset);
        } else {
            this.loading = false;
            /**
             */
            this.emit("complete");
        }
    }

    /**
     * Load asset
     */
    loadAsset(asset: AssetDefinition) {
        if (!isSupported(asset)) {
            return this.loadNext();
        }

        const modelType = isModelFile(asset.url);
        /** For model */
        if (modelType !== ModelFormat.NULL) {
            if (this.isLoaded(asset)) {
                this.onModelLoaded(asset, this.models.get(asset.url)!);
                return;
            }

            console.info("Loading model:", asset.url);
            /** Load model file */
            let loader: THREE.Loader | undefined = undefined;
            switch (modelType) {
                case ModelFormat.OBJ:
                    loader = this.loaders.get('obj') as OBJLoader;
                    break;
                case ModelFormat.GLTF:
                    loader = this.loaders.get('gltf') as GLTFLoader;
                    break;
            }
            if (!loader) {
                console.error('Loader not found');
                return;
            }
            loader.load(asset.url,
                /** on loaded */
                //@ts-ignore
                (object: THREE.Group) => {
                    this.onModelLoaded(asset, object);
                },
                /** on progress */
                undefined,
                /** on error */
                (error: ErrorEvent) => {
                    this.onError(asset, error);
                }
            );
            return;
        }

        const imageType = isImageFile(asset.url);
        /** For texture */
        if (imageType !== ImageFormat.NULL) {
            if (this.isLoaded(asset)) {
                this.onTextureLoaded(asset, this.textures.get(asset.url)!);
                return;
            }
            /** Load texture */
            const loader = this.loaders.get('texture') as THREE.TextureLoader;
            if (!loader) {
                console.error('Loader for textures not found');
                return;
            }
            loader.load(asset.url,
                (texture: THREE.Texture) => {
                    this.onTextureLoaded(asset, texture);
                },
                undefined,
                //@ts-ignore
                (error: ErrorEvent) => {
                    this.onError(asset, error);
                }
            );
        }

        const hdriFormat = isHDRiFile(asset.url);
        if (hdriFormat !== HDRiFormat.NULL) {
            if (this.isLoaded(asset)){
                // Because of saving pmremGenerator result instead of loaded file
                this.hdris.set(asset.name, this.hdris.get(asset.url)!);
                this.emit("hdri", this.hdris.get(asset.url), asset);
                this.loadNext();
                return;
            }

            const loader = this.loaders.get('hdri') as RGBELoader;
            if (!loader) {
                console.error('Loader for HDRi not found');
                return;
            }
            loader.load(asset.url,
                (texture: THREE.Texture) => {
                    this.onHDRiLoaded(asset, texture);
                },
                undefined,
                //@ts-ignore
                (error: ErrorEvent) => {
                    this.onError(asset, error);
                }
            );
        }
    }

    onLoading(){
    }

    /**
     * When model asset loaded call-back
     */
    onModelLoaded(asset: AssetDefinition, model: THREE.Group){

        this.models.set(asset.name, model);
        this.models.set(asset.url, model);

        this.emit("model", model, asset);

        this.loadNext();
    }

    /**
     * When texture asset loaded call-back
     */
    onTextureLoaded(asset: AssetDefinition, texture: THREE.Texture){
        //console.log("Texture Loaded:", asset);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        //texture.colorSpace = THREE.NoColorSpace;
        texture.colorSpace = THREE.SRGBColorSpace;
        //texture.colorSpace = THREE.LinearSRGBColorSpace;
        this.textures.set(asset.name, texture);
        this.textures.set(asset.url, texture);

        this.emit("texture", texture, asset);

        this.loadNext();
    }

    onHDRiLoaded(asset: AssetDefinition, texture: THREE.Texture) {
        const pmremGenerator = new THREE.PMREMGenerator(this.app.renderer);
        const map = pmremGenerator.fromEquirectangular(texture).texture;
        texture.dispose();
        this.hdris.set(asset.name, map);
        this.hdris.set(asset.url, map);

        this.emit("hdri", map, asset);

        this.loadNext();
    }

    onError(asset: AssetDefinition, error: ErrorEvent){
        console.error("Failed to load asset", asset, error);

        this.loadNext();
    }

    /**
     * 3D CREATION BY CONFIGS
     */

    /**
     * Create light source based on config
     *
     * @param {LightSourceConfig} config - light config
     *
     * @returns {THREE.Light} - created light
     */
    createLight(config: LightSourceConfig): THREE.Light {
        const color = parseColor(config.color);
        const ground = parseColor(config.ground ?? "0xffffff");
        const intencity = config.intencity;

        let light;
        switch (config.type) {
            case "hemisphere":
                light = new THREE.HemisphereLight(color, ground, intencity);
                break;
            case "spot":
                light = new THREE.SpotLight(color, ground, intencity);
                break;
            case "point":
            default:
                light = new THREE.PointLight(color, intencity);
                break;
        }

        light.name = config.name;

        light.position.set(
            config.position?.x ?? 0,
            config.position?.y ?? 0,
            config.position?.z ?? 0
        );

        return light;
    }

    /**
     * Create material based on config
     *
     * @param {MaterialConfig} config - material config
     *
     * @returns {THREE.Material} - created material
     */
    createMaterial(config: MaterialConfig): THREE.Material {
        if (this.materials.has(config.name)) {
            return this.materials.get(config.name)!;
        }
        const parameters: any = {};

        if (config.color !== undefined) { parameters.color = parseColor(config.color); }
        if (config.map !== undefined) { parameters.map = this.textures.get(config.map); }
        if (config.bumpMap !== undefined) { parameters.bumpMap = this.textures.get(config.bumpMap); }
        // TODO: normal maps disabled
        //if (config.normalMap !== undefined) { parameters.normalMap = this.textures.get(config.normalMap); }
        if (config.metalness !== undefined) { parameters.metalness = config.metalness; }
        if (config.metalnessMap !== undefined) { parameters.metalnessMap = this.textures.get(config.metalnessMap); }
        if (config.roughness !== undefined) { parameters.roughness =  config.roughness; }
        if (config.roughnessMap !== undefined) { parameters.roughnessMap = this.textures.get(config.roughnessMap); }
        if (config.emissive !== undefined) { parameters.emissive = parseColor(config.emissive); }
        if (config.opacity !== undefined) { parameters.opacity = config.opacity; }
        if (config.shininess !== undefined) { parameters.shininess = config.shininess; }
        if (config.transparent !== undefined) { parameters.transparent = config.transparent; }

        let material;
        switch (config.type) {
            case "physics":
                material = new THREE.MeshPhysicalMaterial(parameters);
                break;
            case "phong":
                material = new THREE.MeshPhongMaterial(parameters);
                break;
            case "standart":
            default:
                material = new THREE.MeshStandardMaterial(parameters);
        }
        material.side = THREE.DoubleSide;
        material.normalScale.set(1, -1);
        material.normalMapType = THREE.ObjectSpaceNormalMap;

        material.name = config.name;
        this.materials.set(config.name, material);
        return material;
    }

    /**
     * Create mesh object based on config and put in new empty group
     *
     * @param {MeshConfig} config - mesh config
     *
     * @returns {THREE.Group} - group with created mesh
     */
    createMesh(config: MeshConfig): THREE.Group {//THREE.Mesh {
        const group = new THREE.Group();
        group.name = config.name;

        let geometry;
        const material = this.materials.get(config.material) ?? new THREE.MeshBasicMaterial({color: 0xff0000});
        const size = config.size ?? {x: 1, y: 1, z: 1};

        switch (config.type) {
            case "box":
            default:
                geometry = new THREE.BoxGeometry(size.x, size.y, size.z);
                break;
        }

        const mesh = new THREE.Mesh(geometry, material);
        mesh.name = config.name;

        const position = config.position ?? {x: 0, y: 0, z: 0};
        mesh.position.set(position.x, position.y, position.z);
        const rotation = config.rotation ?? {x: 0, y: 0, z: 0};
        mesh.rotation.set(degToRad(rotation.x), degToRad(rotation.y), degToRad(rotation.z));
        const scale = config.scale ?? {x: 1, y: 1, z: 1};
        mesh.scale.set(scale.x, scale.y, scale.z);

        group.add(mesh);
        return group;
    }

    /**
     * Create model object based on config and put in new empty group
     * If model object can't be created, group will be empty
     *
     * @param {ObjectConfig} config - 3d object config
     *
     * @returns {THREE.Group | undefined} - cloned model or undefined if not loaded
     */
    createObject(config: ObjectConfig): THREE.Group {
        const group = new THREE.Group();

        const model = this.models.get(config.model)?.clone();
        if (!model) { return group; }

        group.name = config.name;

        const material = config.material ? this.materials.get(config.material) : undefined;
        if (material) {
            AssetsLoader.setMaterial(model, material);
        }

        model.name = config.name;

        const position = config.position ?? {x: 0, y: 0, z: 0};
        model.position.set(position.x, position.y, position.z);
        const rotation = config.rotation ?? {x: 0, y: 0, z: 0};
        model.rotation.set(degToRad(rotation.x), degToRad(rotation.y), degToRad(rotation.z));
        const scale = config.scale ?? {x: 1, y: 1, z: 1};
        model.scale.set(scale.x, scale.y, scale.z);

        group.add(model);

        return model;
    }

    /**
     * Clone all materials with textures to set repeat wrap
     */
    static makeScalableObject(obj: THREE.Object3D): THREE.Object3D {
        obj.traverse((child) => {
            const mesh = child as THREE.Mesh;
            if (!mesh.isMesh) { return; }

            if (Array.isArray(mesh.material)) {
                mesh.material = mesh.material.map(this.makeScalableMaterial);
            } else {
                mesh.material = this.makeScalableMaterial(mesh.material);
            }
        });
        return obj;
    }

    static makeScalableMaterial(mat: THREE.Material): THREE.Material {
        const material = mat.clone() as THREE.MeshStandardMaterial;
        if (material.map) {
            material.map = material.map.clone();
            material.map.wrapS = THREE.RepeatWrapping;
            material.map.wrapT = THREE.RepeatWrapping;
        }
        if (material.normalMap) {
            material.normalMap = material.normalMap.clone();
            material.normalMap.wrapS = THREE.RepeatWrapping;
            material.normalMap.wrapT = THREE.RepeatWrapping;
        }
        if (material.bumpMap) {
            material.bumpMap = material.bumpMap.clone();
            material.bumpMap.wrapS = THREE.RepeatWrapping;
            material.bumpMap.wrapT = THREE.RepeatWrapping;
        }
        if (material.roughnessMap) {
            material.roughnessMap = material.roughnessMap.clone();
            material.roughnessMap.wrapS = THREE.RepeatWrapping;
            material.roughnessMap.wrapT = THREE.RepeatWrapping;
        }
        return material;
    }

    static getMaterials(obj: THREE.Object3D): THREE.Material[] {
        const materials: THREE.Material[] = [];

        obj.traverse((child) => {
            const mesh = child as THREE.Mesh;
            if (!mesh.isMesh) { return; }

            if (Array.isArray(mesh.material)) {
                materials.push(...mesh.material);
            } else if (mesh.material) {
                materials.push(mesh.material);
            }
        });

        return materials;
    }

    static materialRepeat(mat: THREE.Material, x = 1, y = 1) {
        const material = mat as THREE.MeshStandardMaterial;
        if (material.map) {
            material.map.repeat.set(x, y);
        }
        if (material.normalMap) {
            material.normalMap.repeat.set(x, y);
        }
        if (material.bumpMap) {
            material.bumpMap.repeat.set(x, y);
        }
        if (material.roughnessMap) {
            material.roughnessMap.repeat.set(x, y);
        }
    }

    static setMaterial(obj: THREE.Object3D, mat: THREE.Material) {
        obj.traverse((child) => {
            const mesh = child as THREE.Mesh;
            if (!mesh.isMesh) { return; }

            mesh.material = mat;
            if (mat.transparent) {
                mesh.renderOrder = -1;
            }
        });
    }
}

/**
 * Model file formats.
 * NULL represents unsuported model file
 */
enum ModelFormat {
    NULL,
    OBJ,
    GLTF,
};

/**
 * Image file formats.
 * NULL represents unsuported image file
 */
enum ImageFormat {
    NULL,
    JPEG,
    PNG,
};

/**
 *
 */
enum HDRiFormat {
    NULL,
    HDR
};

function isSupported(asset: AssetDefinition): boolean {
    return isModelFile(asset.url) !== ModelFormat.NULL || isImageFile(asset.url) !== ImageFormat.NULL || isHDRiFile(asset.url) !== HDRiFormat.NULL;
}

/**
 * Get model format from URL
 *
 * @param {string} url - URL of resourse
 *
 * @returns {ModelFormat} - model format
 */
function isModelFile(url: string): ModelFormat {
    const ext = url.split('.').pop()?.toLowerCase();

    switch (ext) {
        case 'obj':
            return ModelFormat.OBJ;
        case 'gltf':
        case 'glb': // Include glb format if necessary
            return ModelFormat.GLTF; // Return GLTF format
        default:
            return ModelFormat.NULL;
    }
}

/**
 * Get image format from URL
 *
 * @param {string} url - URL of resourse
 *
 * @returns {ImageFormat} - image format
 */
function isImageFile(url: string): ImageFormat {
    const ext = url.split('.').pop()?.toLowerCase();

    switch (ext) {
        case 'jpg':
        case 'jpeg':
            return ImageFormat.JPEG;
        case 'png':
            return ImageFormat.PNG;
        default:
            return ImageFormat.NULL;
    }
}

/**
 *
 */
function isHDRiFile(url: string) {
    const ext = url.split('.').pop()?.toLowerCase();

    switch (ext) {
        case 'hdr':
            return HDRiFormat.HDR;
        default:
            return HDRiFormat.NULL;
    }
}
