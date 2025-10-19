import * as THREE from 'three';
import { SidePanel } from "./SidePanel";
import { CSG } from 'three-csg-ts';
import { SUBTRACTION, Brush, Evaluator } from 'three-bvh-csg';
import {degToRad} from "../../../Utils";
import AssetsLoader from "../../../3d/AssetsLoader";

export class WindowWallPanelBold extends SidePanel {
    name: string = "roof";
    type = '1window';
    public models: THREE.Mesh[] = [];

    setCustomization(customizationList: string[]) {
        super.setCustomization(customizationList);
        const woodWhiteMaterial = this.loader.materials.get('material_white') || new THREE.MeshStandardMaterial({ color: 0xffffff });
        const woodBlackMaterial =  this.loader.materials.get('material_wood_black') || new THREE.MeshStandardMaterial({ color: 0x000000 });
        const woodPaintedMaterial = this.loader.materials.get('material_wood_painted') || new THREE.MeshStandardMaterial({ color: 0x493c35 });
        const woodMaterial = this.loader.materials.get('material_wood') || new THREE.MeshStandardMaterial({ color: 0x493c35 });

        this.traverse((child: THREE.Object3D)=> {
                if(child.name === 'wall_bold'){
                    if(customizationList.includes('white')) {
                        AssetsLoader.setMaterial(child, woodWhiteMaterial);
                    }else if(customizationList.includes('dark')) {
                        AssetsLoader.setMaterial(child, woodBlackMaterial);
                    }else if(customizationList.includes('painted')) {
                        AssetsLoader.setMaterial(child, woodPaintedMaterial);
                    }
                }
                if(child.name === 'wall_bold_clone'){
                    if(customizationList.includes('white_inner')) {
                        AssetsLoader.setMaterial(child, woodWhiteMaterial);
                    }else if(customizationList.includes('dark_inner')) {
                        AssetsLoader.setMaterial(child, woodBlackMaterial);
                    }else if(customizationList.includes('painted_inner')) {
                        AssetsLoader.setMaterial(child, woodPaintedMaterial);
                    }
                }
                if(child.name === 'window_carcas'){
                    if(customizationList.includes('white')) {
                        AssetsLoader.setMaterial(child, woodWhiteMaterial);
                    }else if(customizationList.includes('dark')) {
                        AssetsLoader.setMaterial(child, woodBlackMaterial);
                    }else if(customizationList.includes('painted')) {
                        AssetsLoader.setMaterial(child, woodPaintedMaterial);
                    }
                }

                if(child.name === 'window'){
                    if(customizationList.includes('white_window')) {
                        AssetsLoader.setMaterial(child, woodWhiteMaterial);
                    }else if(customizationList.includes('dark_window')) {
                        AssetsLoader.setMaterial(child, woodBlackMaterial);
                    }else if(customizationList.includes('painted_window')) {
                        AssetsLoader.setMaterial(child, woodPaintedMaterial);
                    }else if(customizationList.includes('window_wood')) {
                        AssetsLoader.setMaterial(child, woodMaterial);
                    }
                }
            }
        )
    }

    initGeometries() {
        const firstModel = this.loader.models.get('model') as any;
        if (!firstModel) {
            return;
        }

        const modals = this.loader.models.get('model')!;

        // Видаляємо всі наявні дочірні елементи
        this.clearChildren();

        if (this.children.length === 0) {
            //@ts-ignore
            modals.scene.traverse((child: any) => {
                if (child.isMesh) {
                    if ([
                        "roof_wall_frame_gor_start",
                        "wall_roof_potdeksel_exterior",
                        'window_600x600_carcas',
                        'window_600x600_frame',
                        'window_600x600_glass',
                        'window_600x600_cadre',
                        "roof_wall_frame_gor_end",
                        "roof_wall_frame_gor_scaled",
                        "frame_log_roof_50x70",
                        "frame_log_roof_49x70",
                        "frame_log_roof_48x70"
                    ].includes(child.name)) {
                        this.add(child.clone());
                    }
                }
            });
        }

        const houseDepth = this.depth / 1000;
        const houseHeight = this.height / 1000;

        this.traverse((child: any) => {
            child.visible = true;
            if (child.name === "roof_wall_frame_gor_start") {
                child.position.y = 0.2;
                child.position.z = -0.4358;
                child.position.x = 0.032;
            }

            if (child.name === "roof_wall_frame_gor_end") {
                child.position.y = 0.2;
                child.position.z = -houseDepth + 0.4358;
                child.position.x = 0.032;
            }

            if (child.name === "roof_wall_frame_gor_scaled") {
                child.position.set(0.032, 0.2, -0.5592);
                child.scale.z = houseDepth - 1.12;
            }



            if (child.name === "frame_log_roof_49x70") {
                child.position.set(0.067, 0.2, -0.44);
                child.rotation.x = -50 * Math.PI / 180;
                child.scale.y = (houseDepth / 2 ) / Math.cos(40 * Math.PI / 0.180) - 0.6;

                const clonedBalk = child.clone();
                clonedBalk.position.set(0.067, 0.2, -houseDepth + 0.517);
                clonedBalk.rotation.x = 50 * Math.PI / 180;
                clonedBalk.scale.y = (houseDepth / 2 ) / Math.cos(40 * Math.PI / 0.180) - 0.672;
                this.add(clonedBalk);
            }

            if (child.name === "frame_log_roof_48x70") {
                child.position.set(0.067, 0.2, -(houseDepth / 2) + 0.37);
                child.scale.y = (houseDepth / 2 - 0.32) * Math.tan(40 * Math.PI / 180) - 0.42;

                const spacingZ = 0.6;
                const decrementScaleY = 0.47;
                let currentScaleY = child.scale.y - 0.42;

                for (let z = child.position.z + spacingZ; z <= -0.2; z += spacingZ) {
                    const newChild = child.clone();
                    newChild.position.set(0.067, 0.2, z);
                    newChild.scale.y = currentScaleY;
                    this.add(newChild);
                    currentScaleY -= decrementScaleY;
                }

                currentScaleY = child.scale.y;
                for (let z = child.position.z - spacingZ; z >= -houseDepth + 0.4358; z -= spacingZ) {
                    const newChild = child.clone();
                    newChild.position.set(0.067, 0.2, z - 0.09);
                    newChild.scale.y = currentScaleY;
                    this.add(newChild);
                    currentScaleY -= decrementScaleY;
                }
            }


            if (child.name === "window_600x600_cadre") {
                child.position.z = -houseDepth / 2;
                child.position.y =  ( houseHeight / 2/12) + (houseDepth / 1/4)  - 0.6;
                child.visible = houseDepth >= 3.4;
                child.name = 'window_carcas';
            }


            if (child.name === "window_600x600_frame") {
                child.position.z = -houseDepth / 2;
                child.position.y =  ( houseHeight / 2/12) + (houseDepth / 1/4)  - 0.6;
                child.visible = houseDepth >= 3.4;
                child.name = 'window';
            }

            if (child.name === "window_600x600_glass") {
                child.position.z = -houseDepth / 2;
                child.position.y =  ( houseHeight / 2/12) + (houseDepth / 1/4)  - 0.6;
                child.visible = houseDepth >= 3.4;
            }

            if (child.name === "window_600x600_carcas") {
                child.position.z = -houseDepth / 2;
                child.position.y =  ( houseHeight / 2/12) + (houseDepth / 1/4)  - 0.6;
                child.position.x =  0.032;
                child.visible = houseDepth >= 3.4;
            }


            if (child.name === "frame_log_roof_50x70") {
                child.visible = false;
                // child.position.set(0.047, 0.25, -houseDepth / 2 + 0.02);
                // child.scale.y = (houseDepth / 2 - 0.32) * Math.tan(40 * Math.PI / 0.180) - 0.15;
                child.position.x =  0.067;
                const cutter3 = new Brush(
                    new THREE.BoxGeometry(0.125, 0.725 , 0.64)
                        .translate(0, ( houseHeight / 2/12) + (houseDepth / 1/4)  - 0.53, 0) // Центр розташування
                        .scale(1,1 / ((houseDepth / 2 - 0.27) * Math.tan(degToRad(40)) - 0.2), 1 / ((houseDepth / 2 - 0.2) * Math.tan(degToRad(40)) - 0.2))
                );

                let cutted = new Brush(child.geometry.clone(), child.material);
                const CSGEvaluator = new Evaluator();

                const combinedCutted = new Brush(cutted.geometry.clone(), cutted.material);
                if (houseDepth > 3.39) {
                    CSGEvaluator.evaluate(combinedCutted, cutter3, SUBTRACTION, combinedCutted);
                }
                const myMesh = new THREE.Mesh(combinedCutted.geometry, combinedCutted.material);
                myMesh.position.set(0.067, 0.25, -houseDepth / 2 + 0.02);
                myMesh.scale.y = (houseDepth / 2 - 0.32) * Math.tan(40 * Math.PI / 0.180) - 0.15;
                this.add(myMesh);
            }

            if (child.name === "wall_roof_potdeksel_exterior") {
                const redMaterial = new THREE.MeshBasicMaterial({ color: 0xff0000, opacity: 0.4, transparent: true });
                child.visible = false;

                const cutter = new Brush(
                    new THREE.BoxGeometry(2, 10, 15)
                        .rotateX(degToRad(40))
                        .translate(0, 7, -0.932),
                    redMaterial
                );

                const cutter2 = new Brush(
                    new THREE.BoxGeometry(2, 10, 15)
                        .rotateX(degToRad(-40))
                        .translate(0, 7, -(houseDepth - 0.932)),
                    redMaterial
                );
                const cutter3 = new Brush(
                    new THREE.BoxGeometry(0.125, 0.64 , 0.64)
                        .translate(0, ( houseHeight / 2/12) + (houseDepth / 1/4)  - 0.42, -houseDepth / 2),
                    redMaterial
                );
                const cutter4 = new Brush(
                    new THREE.BoxGeometry(2, 10, 25)
                        .translate(0, (houseDepth / 2) * Math.tan(40 * Math.PI / 180) + 4.8, -(houseDepth / 2)),
                    redMaterial
                );

                const cutter5 = new Brush(
                    new THREE.BoxGeometry(2, 0.12, 15)
                        .translate(0, 0, -(houseDepth / 2)),
                );

                const cutter6 = new Brush(
                    new THREE.BoxGeometry(2, 10, 15)
                        .rotateX(degToRad(-40))
                        .translate(0, 7, -(houseDepth - 0.932)),
                    redMaterial
                );

                const topToBottomDistanceY = (houseDepth / 2 - 0.27) * Math.tan(degToRad(40)) - 0.2;
                const topToBottomDistanceZ = (houseDepth / 2 - 0.2) * Math.tan(degToRad(40)) - 0.2;
                let cutted = new Brush(child.geometry.clone(), child.material);

                //cutted.geometry.scale(1, 1, 1);

                const CSGEvaluator = new Evaluator();

                cutted.geometry.translate(0, 0, -houseDepth/2);
                CSGEvaluator.evaluate(cutted, cutter, SUBTRACTION, cutted);

                const combinedCutted = new Brush(cutted.geometry.clone(), cutted.material);
                CSGEvaluator.evaluate(combinedCutted, cutter2, SUBTRACTION, combinedCutted);

                const horizontalBalk = new Brush(combinedCutted.geometry.clone(), combinedCutted.material);
                CSGEvaluator.evaluate(horizontalBalk, cutter5, SUBTRACTION, horizontalBalk);


                const windowCutted = new Brush(horizontalBalk.geometry.clone(), horizontalBalk.material);
                if (houseDepth > 3.39) {
                    CSGEvaluator.evaluate(windowCutted, cutter3, SUBTRACTION, windowCutted);
                }


                const dublicatecombinedCutted = new Brush(windowCutted.geometry.clone(), windowCutted.material);
                CSGEvaluator.evaluate(dublicatecombinedCutted, cutter6, SUBTRACTION, dublicatecombinedCutted);


                const horizontalBottomBalk = new Brush(dublicatecombinedCutted.geometry.clone(), dublicatecombinedCutted.material);
                CSGEvaluator.evaluate(horizontalBottomBalk, cutter4, SUBTRACTION, horizontalBottomBalk);



                const myMesh = new THREE.Mesh(horizontalBottomBalk.geometry, horizontalBottomBalk.material);
                myMesh.position.x =  -0.0003;
                myMesh.position.y =  0.14;
                myMesh.name = 'wall_bold';
                this.add(myMesh);
                const clonedMesh = myMesh.clone();
                clonedMesh.position.x = 0.143;
                clonedMesh.scale.x = -1;
                clonedMesh.name = 'wall_bold_clone';
                this.add(clonedMesh);
            }
        });
    }

    // Метод для очищення всіх дочірніх елементів
    private clearChildren() {
        while (this.children.length > 0) {
            const child = this.children.pop();
            //@ts-ignore
            this.remove(child);
        }
    }
}