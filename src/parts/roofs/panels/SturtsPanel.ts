import * as THREE from 'three';
import {SidePanel} from "./SidePanel";
import {degToRad} from "../../../Utils";

export class SturtsPanel extends SidePanel {
    name: string = "roof";
    type = 'sturts';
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
                    if (['isoolated_plate_headstock_base', 'isoolated_plate_headstock_top', 'sturt_base', 'sturt_scaled', 'sturt_end'].includes(child.name)) {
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

            if(child.name === 'sturt_base'){
                child.position.z = -houseDepth / 2 + 0.205 / 2;
                child.position.y = 0.2;
                this.add(child.clone());

                const mirroredChild = child.clone();

                mirroredChild.scale.z =  -1 ;
                mirroredChild.position.y = 0.2;
                mirroredChild.position.z = -houseDepth / 2 - 0.205 / 2;
                this.add(mirroredChild);
            }


            if(child.name === 'sturt_scaled'){
                const spantbeen_thickness = 0.205;
                const sturt_scaled_y = 0.25 * Math.sin(degToRad(40)) + 0.2;
                const sturt_scaled_z = -houseDepth /2  + spantbeen_thickness / 2 + 0.25 * Math.cos(degToRad(40));

                const tile_ridge_beam_width = 0.075;
                const tri_window_corner_bottom_y = spantbeen_thickness / Math.sin(degToRad(40));
                const spantbeen_depth = (houseDepth - tile_ridge_beam_width) / 2;
                const spantbeen_height = spantbeen_depth * Math.tan(degToRad(40));
                const tri_window_height = spantbeen_height - 0.25 - 0.1185328 + 0.0463829;
                const sturt_z = tri_window_height / 2;
                const sturt_y = ((houseDepth - spantbeen_thickness) / 2 - tri_window_corner_bottom_y) / 2;
                const sturt_length = Math.sqrt(sturt_z**2 + sturt_y**2);

                child.rotation.x = -2 * Math.PI / 9;
                child.position.y = sturt_scaled_y;
                child.position.z = sturt_scaled_z;
                child.scale.z = sturt_length - 0.578;

                this.add(child.clone());

                const mirroredChild = child.clone();
                mirroredChild.rotation.x = 2 * Math.PI / 9;
                mirroredChild.position.y = sturt_scaled_y;
                mirroredChild.position.z = -houseDepth /2  + spantbeen_thickness / 2 - 0.25 * Math.cos(degToRad(40)) - 0.205;
                mirroredChild.scale.z = -sturt_length + 0.578;
                this.add(mirroredChild);
            }

            if(child.name === 'sturt_end'){
                const spantbeen_thickness = 0.205;
                const tri_window_corner_bottom_y = spantbeen_thickness / Math.sin(degToRad(40));
                const sturt_y = ((houseDepth - spantbeen_thickness) / 2 - tri_window_corner_bottom_y) / 2;
                const tile_ridge_beam_width = 0.075;
                const spantbeen_depth = (houseDepth - tile_ridge_beam_width) / 2;
                const spantbeen_height = spantbeen_depth * Math.tan(degToRad(40));
                const tri_window_height = spantbeen_height - 0.25 - 0.1185328 + 0.0463829;
                const sturt_z = tri_window_height / 2;

                child.position.z = -(houseDepth - spantbeen_thickness) / 2 + sturt_y - 0.06;
                child.position.y = sturt_z + 0.15;

                const mirroredChild = child.clone();
                mirroredChild.scale.z =  -1 ;
                mirroredChild.position.y = sturt_z + 0.15;
                mirroredChild.position.z = -(houseDepth - spantbeen_thickness) / 2 - sturt_y - 0.145;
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