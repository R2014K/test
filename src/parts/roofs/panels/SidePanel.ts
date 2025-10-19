import * as THREE from 'three';
import AssetsLoader from '../../../3d/AssetsLoader';

export abstract class SidePanel extends THREE.Object3D {
    name: string = "roof";
    type = '';
    count = false;
    materials: Map<string, THREE.Material> = new Map();
    objects: Map<string, THREE.Object3D> = new Map();
    customization: string[] = [];

    public loader: AssetsLoader;
    public width = 1;
    public height = 1;
    public depth = 1;

    public models: THREE.Mesh[] = [];
    constructor(loader: AssetsLoader) {
        super();
        this.loader = loader;
        this.loader.add({ name: 'model', url: './assets/models/glb/all_roof_parts.glb' });

        this.loader.once('complete', () => {

            // this.loader.models.get('model');

            // console.log("All models loaded:", this.loader.models);
            this.initGeometries();
            this.setCustomization(this.customization);
        });
    }

    abstract initGeometries(): void;
    // 1 Скинути всю кастомізацію на дефолтну (задати матеріал дерево)
    // 2 пробігаємся по всій кастомізації (те що нам прийшло)
    // 3 на кожне значення кастомізації міняєм матеріал
    // 4 для цього ми знаходимо наш обьєкт (Three.js 3d)
    // 5 і сетапимо його матеріал
    setCustomization(customizationList: string[]) {
        this.customization = customizationList;
        const firstModel = this.loader.models.get('model') as any;

        if (!firstModel) {
            return;
        }

    }

    update(width: number, height: number, depth: number) {
        this.width = width;
        this.height = height;
        this.depth = depth;
        this.initGeometries();
        this.setCustomization(this.customization);
    }
}