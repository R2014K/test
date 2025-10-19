import * as THREE from 'three';
import { House } from "../configurator/Types";
import AssetsLoader, {AssetDefinition} from '../3d/AssetsLoader';
import {SidePanel} from "./roofs/panels/SidePanel";
import { CSG } from 'three-csg-ts';
import { SUBTRACTION, Brush, Evaluator } from 'three-bvh-csg';
import {HeadstockPanel} from "./roofs/panels/HeadstockPanel";
import {degToRad} from "../Utils";
import {SturtsPanel} from "./roofs/panels/SturtsPanel";
import {TwoWindowsPanel} from "./roofs/panels/TwoWindowsPanel";
import {BlindWallPanel} from "./roofs/panels/BlindWallPanel";
import {WindowWallPanel} from "./roofs/panels/WindowWallPanel";
import {WindowWallPanelBold} from "./roofs/panels/WindowWallPanelBold";
import {BlindWallPanelBold} from "./roofs/panels/BlindWallPanelBold";

export class ConfigRoof extends THREE.Object3D {
    public house?: House;
    public loader: AssetsLoader;
    public models: THREE.Mesh[] = [];
    public validChild: string[];
    public parentModels: string[];
    customization: string[] = [];
    public sidePanels: Array<SidePanel | undefined> = [];


    name: string = "roof";
    roofType: string = "default";

    constructor(loader: AssetsLoader) {
        super();
        this.loader = loader;

        this.loadAssets();

        this.loader.once('complete', () => {
            this.initGeometries();
        });
        this.validChild = [
            "1",
            "2",
            '8_SILESTONE_BCR_BASE',
            '15_SILESTONE_CUE_BASE',
            '16_SILESTONE_CYC_BASE',
            '18_SILESTONE_DGJ_BASE',
            '25_SILESTONE_GCT_BASE',

            '26_SILESTONE_GE_BASE',
            '29_SILESTONE_ICM_BASE',
            '33_SILESTONE_L3J_BASE',
            '34_SILESTONE_L4J_BASE',
            '40_SILESTONE_LTT_BASE',
            '42_SILESTONE_MAR_BASE',
        ]
        this.parentModels = [
            'clonedBeam'
        ]
        this.loader.load();
    }

    loadAssets(){
        this.loader.add([{ name: 'model', url: './assets/models/glb/R2.glb' }]);
        this.loader.add([{ name: 'material', url: './assets/models/glb/Texture.glb' }]);
    }
    initGeometries() {

        if (!this.house){
            return
        }

        const firstModel =  this.loader.models.get('model') as any;
        const material =  this.loader.models.get('material') as any;

        if (!firstModel) {
            return;
        }

        if (!material) {
            return;
        }

        const scene : any = firstModel.scene;
        const scene2 : any = material.scene;
        this.add(scene);
        this.add(scene2);

        const houseWidth = this.house.width / 1000;
        const houseDepth = this.house.depth / 1000;
        const houseHeight = this.house.height / 1000;
        const roofMaterial = this.house.roof.material;

        let silestoneMaterial: null = null;
        let silestoneCueMaterial: null = null;
        let silestoneCycMaterial: null = null;
        let silestoneDglMaterial: null = null;
        let silestoneGctMaterial: null = null;

        if (this.roofType === "tiles") {
            (this as any).updateSpantbeenPositions(houseDepth);
        }
        if (this.roofType === "red tiles") {
            (this as any).updateSpantbeenPositions(houseDepth);
        }

        scene2.traverse((child: any) => {
            if (this.validChild.includes(child.name)) {
                silestoneMaterial = child.material


                switch (child.name) {
                    case "8_SILESTONE_BCR_BASE":
                        silestoneMaterial = child.material;
                        break;
                    case "15_SILESTONE_CUE_BASE":
                        silestoneCueMaterial = child.material;
                        break;
                    case "25_SILESTONE_GCT_BASE":
                        silestoneGctMaterial = child.material;
                        break;
                    case "18_SILESTONE_DGJ_BASE":
                        silestoneDglMaterial = child.material;
                        break;
                }

                child.visible = false;
            }
        });


        scene.traverse((child: any) => {
                if (this.validChild.includes(child.name)) {
                    child.visible = true;
                    if (child.name === "1") {


                        const myMesh = child.clone();

                        let selectedMaterial: THREE.Material | null = null;

                        switch (roofMaterial) {
                            case 'isolated plates':
                                selectedMaterial = silestoneMaterial;
                                break;
                            case 'tiles':
                                selectedMaterial = silestoneCueMaterial;
                                break;
                            case 'red tiles':
                                selectedMaterial = silestoneGctMaterial;
                                break;
                            case 'leien dak':
                                selectedMaterial = silestoneDglMaterial;
                                break;
                        }

                        myMesh.material = selectedMaterial ?? new THREE.MeshStandardMaterial({ color: 0xcccccc });

                        this.add(myMesh);
                        child.visible = false;
                    }
                    if (child.name === "2") {
                        const redMaterial = new THREE.MeshBasicMaterial({
                            color: 0xff0000,
                            opacity: 0.4,
                            transparent: true,
                        });
                        child.visible = false;

                        const cutter = new Brush(
                            new THREE.BoxGeometry(0.50, 10, 0.940).translate(0.23, 0, 0),
                            redMaterial
                        );

                        const cutter2 = new Brush(
                            new THREE.CylinderGeometry(0.05, 0.05, 0.940).translate(-0.20, 0, 0),
                            redMaterial
                        );

                        const cutted = new Brush(child.geometry.clone(), silestoneMaterial ?? new THREE.MeshStandardMaterial({ color: 0xcccccc }));
                        cutted.geometry.translate(0, -0.02, 0);
                        cutted.geometry.scale(houseWidth / 2, 1, houseDepth / 2);

                        const evaluator = new Evaluator();
                        evaluator.evaluate(cutted, cutter, SUBTRACTION, cutted);

                        const dublicatecombinedCutted = new Brush(cutted.geometry.clone(), cutted.material);
                        evaluator.evaluate(dublicatecombinedCutted, cutter2, SUBTRACTION, dublicatecombinedCutted);

                        const myMesh = new THREE.Mesh(dublicatecombinedCutted.geometry, silestoneMaterial ?? new THREE.MeshStandardMaterial({ color: 0xcccccc }));
                        let selectedMaterial: THREE.Material | null = null;

                        switch (roofMaterial) {
                            case 'isolated plates':
                                selectedMaterial = silestoneMaterial;
                                break;
                            case 'tiles':
                                selectedMaterial = silestoneCueMaterial;
                                break;
                            case 'red tiles':
                                selectedMaterial = silestoneGctMaterial;
                                break;
                            case 'leien dak':
                                selectedMaterial = silestoneDglMaterial;
                                break;
                        }

                        myMesh.material = selectedMaterial ?? new THREE.MeshStandardMaterial({ color: 0xcccccc });

                        this.add(myMesh);
                        // this.add(cutter2);
                    }

                } else {
                    child.visible = child.parent != scene;
                }
        });
    }

    logObjects() {
        this.models.forEach((model, index) => {
        });
    }


    update(house: House) {
        this.house = house;

        let height = this.house.depth * 0.5 * Math.tan(degToRad(40)) + 52;
        let depth = this.house.depth;
        let positionOffset = 0;
        if (house.roof.material === 'tiles' || house.roof.material === 'red tiles'){
            height += 100;
            depth += 237;
            positionOffset = 0.118;

        }

        if(this.sidePanels.length > house.roof.walls.length){
            for(let i = house.roof.walls.length; i < this.sidePanels.length; i++) {
                if(this.sidePanels[i]){
                    this.remove(this.sidePanels[i]!);
                }
            }
        }

        this.sidePanels.length = house.roof.walls.length;

        for(let i = 0; i < house.roof.walls.length; i++) {

            if(this.sidePanels[i] && this.sidePanels[i]!.type === house.roof.walls[i].type){
                continue;
            }
            if (this.sidePanels[i]){
                this.remove(this.sidePanels[i]!);
                this.sidePanels[i] = undefined;
            }

            if (house.roof.walls[i].type === "headstock") {
                this.sidePanels[i] = new HeadstockPanel(this.loader!);
            }


            if (house.roof.walls[i].type === "sturts") {
                this.sidePanels[i] = new SturtsPanel(this.loader!);
            }

            if (house.roof.walls[i].type === "2windows") {
                this.sidePanels[i] = new TwoWindowsPanel(this.loader!);
            }

            if (house.roof.walls[i].type === "wall_2") {
                this.sidePanels[i] = new BlindWallPanelBold(this.loader!);
            }

            if (house.roof.walls[i].type === "wall") {
                this.sidePanels[i] = new BlindWallPanel(this.loader!);
            }

            if (house.roof.walls[i].type === "1window") {
                this.sidePanels[i] = new WindowWallPanel(this.loader!);

            }

            if (house.roof.walls[i].type === "1window_2") {
                this.sidePanels[i] = new WindowWallPanelBold(this.loader!);

            }

            if(this.sidePanels[i]){
                this.add(this.sidePanels[i]!);
            }
        }

        // Пробігаємось по нашим панелям
        for(let i = 0; i < this.sidePanels.length; i++) {
            //якщо немає панелі то пропускаємо
            if (!this.sidePanels[i]) {
               continue;
            }

            //оновлюємо панель по розмірам
            this.sidePanels[i]!.update(this.house.width, height, depth);


            this.sidePanels[i]!.setCustomization(house.roof.walls[i].customization)


            // якщо матеріал криші тайлс або ред тайлс то ми зсовуємо позицію панелі по Z
            if (house.roof.material === 'tiles' || house.roof.material === 'red tiles') {
                this.sidePanels[i]!.position.z = positionOffset;
            }else{
                this.sidePanels[i]!.position.z = 0;
            }

            if(house.roof.walls[i].rotation === 0){
                this.sidePanels[i]!.scale.x = 1;
                this.sidePanels[i]!.position.x = 0;
            }else{
                this.sidePanels[i]!.scale.x = -1;
                this.sidePanels[i]!.position.x = 200 / 1000;
            }

            if(i === 0){
                // this.sidePanels[i]!.scale.x = 1;

                //this.sidePanels[i]!.position.x = 0;
                continue
            }

            if (i === 1) {
                this.sidePanels[i]!.position.x += ((this.house.width  - 200) / 1000) + 0.2;
                this.sidePanels[i]!.scale.x = -1;
                continue
            }

            this.sidePanels[i]!.position.x += (i - 1) * ((this.house.width  - 200) / 1000)  / (this.sidePanels.length - 1);
            //this.sidePanels[i]!.scale.x = 1;

        }

        // Перезавантажуємо геометрії з новими розмірами будинку
        this.initGeometries();
        this.logObjects();
    }
}