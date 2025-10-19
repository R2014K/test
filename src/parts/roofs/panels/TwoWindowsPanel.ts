import * as THREE from 'three';
import { SidePanel } from "./SidePanel";

export class TwoWindowsPanel extends SidePanel {
    name: string = "roof";
    type = '2windows';
    public models: THREE.Mesh[] = [];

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
                    if (['isoolated_plate_headstock_base', 'isoolated_plate_headstock_top', 'tri_window_bar_gor', 'tri_window_bar_slanted', 'tri_window_bar_vert', 'tri_window_corner_bottom', 'tri_window_corner_stright', 'tri_window_corner_top', 'tri_window_glass'].includes(child.name)) {
                        this.add(child.clone());
                    }
                }
            });
        }


        const houseDepth = this.depth / 1000;
        const houseHeight = this.height / 1000;

        this.traverse((child: any) => {
            child.visible = true;
            if (child.name === "isoolated_plate_headstock_base") {
                child.position.z = -houseDepth / 2;
                child.position.y = 0.2;
                //child.scale.y = (houseDepth / 2 - 0.32) * Math.tan(40 * Math.PI / 0.180) - 0.2;
                //child.scale.y = (houseHeight / 2 - 0.32) * houseHeight - 0.2;
                child.scale.y = houseHeight -  0.32 - 0.2;
            }


            if (child.name === "isoolated_plate_headstock_top") {
                child.position.z = -houseDepth / 2;
                child.position.y = houseHeight -  0.32;
                // від ширини будинку половину ділимо, потім віднімаємо 120 та віднімаємо 318,923 і коли ми цей розмір помножимо на тангенс 40 градусів і + 0.2 відстань від початку балки ми отримаємо потрібний розмір але від верху балки
                // тобто балка має 205 на 205 і 205 / sin(40) = 31 318,923
            }

            if (child.name === "tri_window_glass") {
                const topToBottomDistanceY = (houseDepth / 2 - 0.45) * Math.tan(40 * Math.PI / 180) - 0.2;
                const topToBottomDistanceZ = (houseDepth / 2 - 0.68);

                child.scale.y = topToBottomDistanceY ;
                child.scale.z = topToBottomDistanceZ;

                child.position.z = -houseDepth / 2 + 0.285 / 2;
                child.position.y = 0.240;
                const mirroredChild = child.clone();
                mirroredChild.scale.z = -1 * (topToBottomDistanceZ);
                mirroredChild.position.y = 0.240;
                mirroredChild.position.z = -houseDepth / 2 - 0.285 / 2;
                this.add(mirroredChild);
            }

            if (child.name === "tri_window_corner_stright") {
                child.position.z = -houseDepth / 2 + 0.205 / 2;
                child.position.y = 0.2;

                const mirroredChild = child.clone();

                mirroredChild.scale.z =  -1 ;
                mirroredChild.position.y = 0.2;
                mirroredChild.position.z = -houseDepth / 2 - 0.205 / 2;
                this.add(mirroredChild);
            }

            if (child.name === "tri_window_bar_gor") {
                const cornerBottomZ = -0.43;
                const distanceToCornerBottomZ = Math.abs(cornerBottomZ - (-houseDepth / 2 + 0.352));
                child.position.z = -houseDepth / 2 + 0.455 / 2;
                child.position.y = 0.2;
                child.scale.z = distanceToCornerBottomZ ;

                const mirroredChild = child.clone();
                mirroredChild.scale.z = -1 * (distanceToCornerBottomZ);
                mirroredChild.position.y = 0.2;
                mirroredChild.position.z = -houseDepth / 2 - 0.455 / 2;

                this.add(mirroredChild);
            }

            if (child.name === "tri_window_bar_vert") {
                child.position.z = -houseDepth / 2 + 0.205 / 2;
                child.position.y = 0.325;
                child.scale.y = (houseDepth / 2 - 0.352) * Math.tan(40 * Math.PI / 0.180) - 0.4;

                const mirroredChild = child.clone();
                mirroredChild.scale.y = (houseDepth / 2 - 0.352) * Math.tan(40 * Math.PI / 0.180) - 0.4;
                mirroredChild.position.y = 0.325;
                mirroredChild.position.z = -houseDepth / 2 - 0.285 / 2;

                this.add(mirroredChild);
            }

            if (child.name === "tri_window_corner_bottom") {
                child.position.z = -0.4358;
                child.position.y = 0.2;

                const mirroredChild = child.clone();

                mirroredChild.scale.z =  -1 ;
                mirroredChild.position.y = 0.2;
                mirroredChild.position.z = -houseDepth + 0.4358;
                this.add(mirroredChild);
            }

            if (child.name === "tri_window_bar_slanted") {
                child.position.z = -0.528;
                child.position.y = 0.2775;
                child.rotation.x = 40 * Math.PI / 180;
                child.scale.z = (houseDepth / 2 - 0.315) / Math.cos(40 * Math.PI / 0.180) - 0.534;
                const mirroredChild = child.clone();
                mirroredChild.rotation.x = -2 * Math.PI / 9;
                mirroredChild.scale.z =  -1 * (houseDepth / 2 - 0.315) / Math.cos(40 * Math.PI / 0.180) + 0.534;
                mirroredChild.position.y = 0.2775;
                mirroredChild.position.z = -houseDepth + 0.528;
                this.add(mirroredChild);
            }

            if (child.name === "tri_window_corner_top") {
                child.position.z = -houseDepth / 2 + 0.205 / 2;
                child.position.y = (houseDepth / 2 - 0.3) * Math.tan(40 * Math.PI / 180);

                const mirroredChild = child.clone();

                mirroredChild.scale.z =  -1 ;
                mirroredChild.position.y = (houseDepth / 2 - 0.3) * Math.tan(40 * Math.PI / 180);
                mirroredChild.position.z = -houseDepth / 2 - 0.205 / 2;
                this.add(mirroredChild);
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