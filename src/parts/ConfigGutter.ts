import * as THREE from 'three';
import AssetsLoader from '../3d/AssetsLoader';
import { Gutter, House } from '../configurator/Types';

class ConfigGutter extends THREE.Object3D {

    glb: any;
    loader?: AssetsLoader;

    config?: Gutter;
    house?: House;

    models: Map<string, THREE.Object3D> = new Map();
    materials: Map<string, THREE.Material> = new Map();

    spout?: THREE.Object3D;
    bracket?: THREE.Object3D;
    brackets: THREE.Object3D[] = [];
    gutter?: THREE.Object3D;
    end?: THREE.Object3D;
    pipe?: THREE.Object3D;
    holder?: THREE.Object3D;
    holders: THREE.Object3D[] = [];

    init(loader: AssetsLoader) {
        this.loader = loader;

        // this.loader.once("complete", this.create, this);
        // this.loader.add({
        //     name: "gutter",
        //     url: "./assets/models/glb/gutter.glb"
        // });
        // this.loader.add({
        //     name: "zink_base",
        //     url: "./assets/textures/zink/zink_base_color.png"
        // });
        // this.loader.add({
        //     name: "zink_black_base",
        //     url: "./assets/textures/zink/zink_black_base_color.png"
        // });
        this.loader.load();
    }

    create(){
        const mat1 = this.loader?.createMaterial({
            name: "zink",
            type: "standart",
            roughness: 0.359,
            metalness: 1,
            map: "zink_base"
        });
        const mat2 = this.loader?.createMaterial({
            name: "zink_black",
            type: "standart",
            roughness: 0.359,
            metalness: 1,
            map: "zink_black_base"
        });
        if (mat1) {
            this.materials.set(mat1.name, mat1);
        }
        if (mat2) {
            this.materials.set(mat2.name, mat2);
        }

        this.glb = this.loader?.models.get("gutter");
        if (!this.glb) {
            return;
        }

        const scene = this.glb.scene as THREE.Group;
        scene.traverse((obj) => {
            if (obj.name) {
                this.models.set(obj.name, obj);
            }
            const mesh = obj as THREE.Mesh;
            if (mesh.isMesh) {
                if (mesh.material) {
                    if (Array.isArray(mesh.material)) {
                        mesh.material.forEach((mat) => {(mat as THREE.MeshStandardMaterial).normalMap = null});
                    } else {
                        (mesh.material as THREE.MeshStandardMaterial).normalMap = null;
                    }
                }
            }
        });

        this.spout = this.models.get('gutter_spout')?.clone();
        if (this.spout) {
            this.spout.position.set(0,0,0);
            this.add(this.spout);
        }

        this.bracket = this.models.get('gutter_bracket');

        this.gutter = this.models.get('gutter')?.clone();
        if (this.gutter) {
            this.gutter.position.set(0,0,0);
            this.add(this.gutter);
        }

        this.end = this.models.get('gutter_end')?.clone();
        if (this.end) {
            this.end.position.set(0,0,0);
            this.add(this.end);
        }

        this.pipe = this.models.get('gutter_pipe')?.clone();
        if (this.pipe) {
            this.pipe.scale.set(1,1,1);
            this.pipe.position.set(0,0,0);
            this.add(this.pipe);
        }

        this.holder = this.models.get('gutter_pipe_holder');

        if (this.config && this.house) {
            this.update(this.config, this.house);
        }
    }

    update(config: Gutter, house: House) {
        this.config = config;
        this.house = house;

        if (this.spout) {
            this.spout.position.y = (house.height + config.oversize.top) * 0.001;
            this.spout.position.x = -(config.oversize.left) * 0.001;
        }

        const bracketStartX = config.brackets.start;
        const bracketStep = config.brackets.step;
        const bracketsCount = ((house.width + config.oversize.left + config.oversize.right) - bracketStartX) / bracketStep;

        this.brackets.forEach((bracket) => bracket.visible = false);

        for (let i = 0; i < bracketsCount; ++i){
            const bracket = this.brackets[i] ?? this.addBracket();
            if (!bracket) { continue; }
            bracket.visible = true;
            bracket.position.x = bracketStartX - config.oversize.left + i * bracketStep;
            bracket.position.x *= 0.001;
            bracket.position.y = (house.height + config.oversize.top) * 0.001;
        }

        const gutterX = -config.oversize.left + 600;
        const gutterLength = (house.width + config.oversize.left + config.oversize.right) - 600;

        if (this.gutter) {
            this.gutter.scale.x = gutterLength * 0.001;
            this.gutter.position.x = gutterX * 0.001;
            this.gutter.position.y = (house.height + config.oversize.top) * 0.001;
        }

        if (this.end) {
            this.end.position.x = gutterX + gutterLength;
            this.end.position.x *= 0.001;
            this.end.position.y = (house.height + config.oversize.top) * 0.001;
        }

        if (this.pipe) {
            this.pipe.scale.y = (house.height + config.oversize.top + config.oversize.bottom - 180) * 0.001;
            this.pipe.position.y = (-config.oversize.bottom + config.oversize.top - 100) * 0.001;
            this.pipe.position.x = (-config.oversize.left) * 0.001;
        }

        const holderStartY = config.holders.fromTop 
            ? (house.height + config.oversize.top) - config.holders.start 
            : -config.oversize.bottom + config.holders.start;
        const holderStep = config.holders.fromTop 
            ? -config.holders.step
            : config.holders.step;
        const holdersCount = (house.height + config.oversize.top + config.oversize.bottom - config.holders.start - 180) / config.holders.step;

        this.holders.forEach((holder) => holder.visible = false);

        for (let i = 0; i < holdersCount; ++i){
            const holder = this.holders[i] ?? this.addHolder();
            if (!holder) { continue; }
            holder.visible = true;
            holder.position.x = this.pipe?.position.x ?? 0;
            holder.position.y = holderStartY + i * holderStep;
            holder.position.y *= 0.001;
        }

        if (config.material) {
            this.setMaterial(config.material);
        }
    }

    addBracket(){
        if (!this.bracket) { return; }

        const bracket = this.bracket.clone();
        bracket.position.set(0,0,0);
        this.add(bracket);
        this.brackets.push(bracket);

        return bracket;
    }

    addHolder(){
        if (!this.holder) { return; }

        const holder = this.holder.clone();
        holder.position.set(0,0,0);
        this.add(holder);
        this.holders.push(holder);

        return holder;
    }

    setMaterial(name: string) {
        const mat = this.materials.get(name);
        if (!mat) { return; }
        AssetsLoader.setMaterial(this, mat);
    }
}

export default ConfigGutter;
