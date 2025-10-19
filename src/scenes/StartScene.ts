import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import BaseEnvironment from '../parts/BaseEnvironment';
import BaseScene from '../3d/BaseScene';
import App from '../3d/App';
import { ConfigRoof } from '../parts/ConfigRoof';
import { House } from '../configurator/Types';
import AssetsLoader from '../3d/AssetsLoader'; // Імпортуємо AssetsLoader

class StartScene extends BaseScene {
    app?: App;
    controls?: OrbitControls;
    roof?: ConfigRoof;
    house: House;
    loader: AssetsLoader; // Змінили тип на AssetsLoader

    constructor(app: App, house: House) {
        super();
        this.app = app;
        this.house = house;
        this.loader = new AssetsLoader(app); // Ініціалізуйте AssetsLoader
    }

    init() {
        this.background = new THREE.Color(0xdddddd);

        const env = new BaseEnvironment();
        this.add(env);

        if (!this.app) { return; }
        const canvas = this.app.canvas; // Save to variable
        this.controls = new OrbitControls(this.camera, canvas);
        this.camera.position.z = 5;
        this.controls.update();

        this.loader.load();
        this.loader.on("model", (model, asset) => {
            // Handle loaded model here
            this.handleLoadedModel(model);
        });
    }
    handleLoadedModel(model: any) {
        this.add(model);
        // Further processing of the model
    }
    loadAssets() {
        if (!this.app) { return; }

        const loader = new GLTFLoader();
        loader.load(
            '../../assets/models/glb/all_roof_parts.glb',
            (gltf) => {
                // Existing logic
            },
            (xhr) => {
            },
            (error) => {
                console.error('An error happened while loading the model:', error);
                // Optionally, implement retry logic or fallback here
            }
        );
    }

    tick(delta: number) {
        this.controls?.update();
    }
}

export default StartScene;
