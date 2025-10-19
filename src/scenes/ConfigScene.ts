import * as THREE from "three";
import { EnvironmentConfig, HouseConfig, SceneConfig } from "../3d/Types";
import BaseScene from "../3d/BaseScene";
import App from "../3d/App";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import { loadJSON, parseColor } from "../Utils";
import ConfigEnvironment from "../parts/ConfigEnvironment";
import { ColumnData, House, WallSectionData } from "../configurator/Types";
import ConfigHouse from "../parts/ConfigHouse";
import HouseWall from "../parts/HouseWall";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment";
import { SceneEnvironment } from "./SceneEnvironment";
import HouseColumn from "../parts/HouseColumn";

// TODO: MAKE INTENT TO 4 SPACES!!!!!!

/**
 * Class that represent 3D scene with configs that contains all models, textures, materials, meshes to use in scene and child elements.
 * Also, scene has EventEmitter3, so you can send events outside.
 */
class ConfigScene extends BaseScene {
    /** Instance of 3D app */
    app?: App;
    /** Camera orbit controls */
    controls?: OrbitControls;
    /** Raycaster */
    raycaster = new THREE.Raycaster();
    pointer = new THREE.Vector2();
    pointerPx = new THREE.Vector2();
    isPointerDown = false;

    selecting = false;

    /** Environment scene */
    env?: ConfigEnvironment;
    house?: ConfigHouse;

    wallSectionsData?: WallSectionData[];
    houseConfig?: House;
    config?: SceneConfig;

    aDuration = 1000;
    aElapsed = 1000;
    aStartPosition?: THREE.Vector3;
    aTargetPosition?: THREE.Vector3;
    aStartRotation?: THREE.Quaternion;
    aTargetRotation?: THREE.Quaternion;

    /** Init method that calls when scene is shows */
    init(app: App) {
        this.controls = new OrbitControls(this.camera, app.canvas);
        //this.controls.enableDamping = true;

        this.app = app;
        // app.canvas.style.width = '100%'
        app.canvas.addEventListener("pointerdown", this.onPointerDown);
        app.canvas.addEventListener("pointermove", this.onPointerMove);
        app.canvas.addEventListener("pointerup", this.onPointerUp);
        app.canvas.addEventListener("pointerleave", this.onPointerLeave);
    }

    onPointerDown = (event: PointerEvent) => {
        if (!this.selecting) { return; }
        if (!this.house) { return; }
        if (!this.raycaster) { return; }

        this.isPointerDown = true;
        const rect = this.app!.canvas.getBoundingClientRect();
        const px = event.clientX - rect.left;
        const py = event.clientY - rect.top;
        this.pointer.x = ( px / this.app!.canvas.width) * 2 - 1;
        this.pointer.y = - ( py / this.app!.canvas.height) * 2 + 1;
        this.pointerPx.x = px;
        this.pointerPx.y = py;
    };
    onPointerMove = (event: PointerEvent) => {
        if (!this.selecting) { return; }
        if (!this.house) { return; }
        if (!this.raycaster) { return; }

        const rect = this.app!.canvas.getBoundingClientRect();
        const px = event.clientX - rect.left;
        const py = event.clientY - rect.top;
        const x = ( px / this.app!.canvas.width) * 2 - 1;
        const y = - ( py / this.app!.canvas.height) * 2 + 1;
        if (this.isPointerDown) {
            const dx = this.pointerPx.x - px;
            const dy = this.pointerPx.y - py;
            if ((dx*dx + dy*dy) > 16) {
                this.isPointerDown = false;
            }
        } else {
            this.house.wallBoxes.forEach((box) => {
                const mesh = box as THREE.Mesh;
                if (!mesh.isMesh) { return; }
                const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
                material.opacity = 0;
            });
            this.pointer.x = x;
            this.pointer.y = y;
            this.raycaster?.setFromCamera(this.pointer, this.camera);
            const intersects = this.raycaster.intersectObject(this.house.wallBoxParent);
            if (intersects[0]) {
                const mesh = intersects[0].object as THREE.Mesh;
                if (!mesh.isMesh) { return; }

                const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
                material.opacity = 0.5;
            }
        }
    };
    onPointerUp = (event: PointerEvent) => {
        if (!this.selecting) { return; }
        if (!this.house) { return; }
        if (!this.raycaster) { return; }

        const rect = this.app!.canvas.getBoundingClientRect();
        const px = event.clientX - rect.left;
        const py = event.clientY - rect.top;
        this.pointer.x = ( px / this.app!.canvas.width) * 2 - 1;
        this.pointer.y = - ( py / this.app!.canvas.height) * 2 + 1;
        if (this.isPointerDown) {
            this.raycaster?.setFromCamera(this.pointer, this.camera);
            const intersects = this.raycaster.intersectObject(this.house.wallBoxParent);
            if (intersects[0]) {
                this.selecting = false;
                this.emit("wall-click", intersects[0].object.name);

                const mesh = intersects[0].object as THREE.Mesh;
                if (!mesh.isMesh) { return; }

                const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
                material.opacity = 0;
            }
        }
        this.isPointerDown = false;
    };
    onPointerLeave = (event: PointerEvent) => {
        if (!this.selecting) { return; }
        if (!this.house) { return; }
        if (!this.raycaster) { return; }

        this.house.wallBoxes.forEach((box) => {
            const mesh = box as THREE.Mesh;
            if (!mesh.isMesh) { return; }
            const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
            material.opacity = 0;
        });
    };

    destroy(){
        super.destroy();

        this.app?.canvas.removeEventListener("pointerdown", this.onPointerDown);
        this.app?.canvas.removeEventListener("pointermove", this.onPointerMove);
        this.app?.canvas.removeEventListener("pointerup", this.onPointerUp);
    }

    resetCamera(){
        if (!this.config) { return; }

        this.camera.position.set(
            this.config.camera.position.x, 
            this.config.camera.position.y, 
            this.config.camera.position.z
        );

        this.controls?.target.set(
            this.config.camera.target?.x ?? 0,
            this.config.camera.target?.y ?? 0,
            this.config.camera.target?.z ?? 0
        );
    }

    focusOn(wallId: number | string, animated = true) {
        if (!this.house) {
            //console.log("No house");
            return;
        }

        const name = `${wallId}`;
        const box = this.house.wallBoxes.find((b) => b.name === name);
        if (!box) {
            //console.log("No wall box");
            return;
        }
        const id = parseInt(name);
        if (isNaN(id)) {
            //console.log("Wall ID is NaN", name);
            return;
        }
        const wall = this.house.walls.find((w) => w.data && w.data.id === id);
        if (!wall) {
            //console.log("No wall");
            return;
        }
        const dirX = wall.data!.end.x - wall.data!.start.x;
        const dirY = wall.data!.end.y - wall.data!.start.y;

        const geom = box.geometry as THREE.BoxGeometry;
        const params = geom.parameters;
        const size = new THREE.Vector3(
            params.width * box.scale.x,
            params.height * box.scale.y,
            params.depth * box.scale.z
        );
        const center = box.position.clone();
        const halfHeight = params.height * box.scale.y / 2;
        const halfWidth = params.width * box.scale.x / 2;
        center.y += halfHeight;
        if (dirX === 1) {
            center.x += halfWidth;
        } else if (dirX === -1) {
            center.x += -halfWidth;
        }
        if (dirY === 1) {
            center.z += -halfWidth;
        } else if (dirY === -1) {
            center.z += halfWidth;
        }
        center.applyMatrix4(this.house.wallBoxParent.matrixWorld);

        const maxD = Math.max(size.x, size.y, size.z);
        const camera = this.camera as THREE.PerspectiveCamera;
        const fov = camera.fov * (Math.PI / 180);
        const distance = this.config?.cameraFocusDistance ?? 1.1 * maxD / (2 * Math.tan(fov / 2));

        const targetPosition = center.clone();
        //camera.position.set(center.x, center.y, center.z);
        if (dirX === 1) {
            //camera.position.z += distance;
            targetPosition.z += distance;
        } else if (dirX === -1) {
            //camera.position.z -= distance;
            targetPosition.z -= distance;
        }
        if (dirY === 1) {
            //camera.position.x += distance;
            targetPosition.x += distance;
        } else if (dirY === -1) {
            //camera.position.x -= distance;
            targetPosition.x -= distance;
        }
        if (animated) {
            this.controls!.enabled = false;
            this.aStartPosition = camera.position.clone();
            this.aTargetPosition = targetPosition;
            this.aStartRotation = camera.quaternion.clone();

            camera.position.copy(targetPosition);
            camera.lookAt(center);
            this.aTargetRotation = camera.quaternion.clone();
            camera.position.copy(this.aStartPosition);
            camera.quaternion.copy(this.aStartRotation);

            this.aElapsed = 0;
            this.controls?.target.copy(center);
        } else {
            camera.position.copy(targetPosition);
            camera.lookAt(center);
            this.controls?.target.copy(center);
            this.controls?.update();
        }
    }

    onAnimationComplete(){
        this.controls!.enabled = true;
        this.controls?.update();
    }

    setWallSectionsData(data: WallSectionData[]) {
        HouseWall.addData(data);
    }

    setColumnsData(data: ColumnData[]) {
        HouseColumn.addData(data);
    }

    /** Set config to this scene */
    setConfig(config: SceneConfig) {
        if (config.background) {
            this.background = new THREE.Color(parseColor(config.background));
        }
        if (config.modelview) {
            const pmremGenerator = new THREE.PMREMGenerator( this.app!.renderer );
            //this.environment = pmremGenerator.fromScene( new RoomEnvironment(), 0.04 ).texture;
            this.environment = pmremGenerator.fromScene( new SceneEnvironment(), 0.04 ).texture;
        } else if (config.hdri) {
            this.app!.loader.add({
                name: "HDRi",
                url: config.hdri
            });
            //this.app!.loader.once('hdri', (texture) => {
            //    this.createHDRi(texture);
            //});
            this.app!.loader.once('complete', () => {
                const texture = this.app?.loader.textures.get('HDRi') || this.app?.loader.hdris.get('HDRi');
                if (texture) {
                    this.createHDRi(texture);
                }
            });
        }

        (this.camera as THREE.PerspectiveCamera).fov = config.camera.fov ?? 45;
        (this.camera as THREE.PerspectiveCamera).updateProjectionMatrix();
        this.camera.position.set(
            config.camera.position.x+10,
            config.camera.position.y,
            config.camera.position.z - 18
        );
        this.controls?.target.set(
            config.camera.target?.x ?? 0,
            config.camera.target?.y ?? 0,
            config.camera.target?.z ?? 0
        );
        this.controls?.update();

        /** Loads environment config */
        loadJSON(config.environment).then((envConfig: EnvironmentConfig) => {
            /** Load resources */
            envConfig.textures?.forEach((tc) => this.app?.loader.add(tc));
            envConfig.models?.forEach((mc) => this.app?.loader.add(mc));

            this.app?.loader.once("complete", () => {
                this.createEnvironment(envConfig);
            });
            this.app?.loader.load();
        });

        /** Loads house config */
        loadJSON(config.house).then((houseVisual: HouseConfig) => {
            /** Load resources */
            houseVisual.textures?.forEach((tc) => this.app?.loader.add(tc));
            houseVisual.models?.forEach((mc) => this.app?.loader.add(mc));

            this.app?.loader.once("complete", () => {
                this.house = new ConfigHouse();

                this.add(this.house);
                this.house.init(houseVisual, this.app!.loader);

                if (this.houseConfig) {
                    this.house.setHouse(this.houseConfig);
                    this.house.position.set(
                        -this.houseConfig.width * 0.001 * 0.5,
                        0,
                        this.houseConfig.depth * 0.001 * 0.5
                    );
                }
            });
            this.app?.loader.load();
        });
        this.config = config;
    }

    /** Apply house config to the scene */
    setHouse(house: House) {
        this.houseConfig = house;
        this.env?.setHouse(house);
        this.house?.setHouse(house);
        this.house?.position.set(
            -this.houseConfig.width * 0.001 * 0.5,
            0,
            this.houseConfig.depth * 0.001 * 0.5
        );
    }

    createHDRi(texture: THREE.Texture) {
        this.environment = texture;
        //this.environment.mapping = THREE.EquirectangularReflectionMapping;
        //this.environment.mapping = THREE.EquirectangularRefractionMapping;
    }

    createEnvironment(envConfig: EnvironmentConfig){
        this.env = new ConfigEnvironment();
        this.add(this.env);
        this.env.init(envConfig, this.app!.loader);

        if (this.houseConfig) {
            this.env.setHouse(this.houseConfig);
        }
    }

    tick(delta: number) {
        if (this.aElapsed < this.aDuration) {
            this.aElapsed += delta;
            // Calculate interpolation factor
            let t = Math.min(this.aElapsed / this.aDuration, 1);

            // easing
            t = 1 - (1 - t)*(1 - t)*(1 - t)*(1 - t);

            // Interpolate position
            this.camera.position.lerpVectors(this.aStartPosition!, this.aTargetPosition!, t);

            // Interpolate rotation
            this.camera.quaternion.copy(this.aStartRotation!);
            this.camera.quaternion.slerp(this.aTargetRotation!, t);

            if (this.aElapsed >= this.aDuration) {
                this.onAnimationComplete();
            }
        } else {
            this.controls?.update(delta * 0.001);
        }
        //this.raycaster?.setFromCamera(this.pointer, this.camera);
    }
}

export default ConfigScene;
