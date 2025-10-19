import * as THREE from 'three';
import {SidePanel} from "./SidePanel";

export class HeadstockPanel extends SidePanel {
    name: string = "roof";
    type = 'HeadstockPanel';
    public models: THREE.Mesh[] = [];


    initGeometries() {
        const firstModel = this.loader.models.get('model') as any;
        if (!firstModel) {
            return;
        }

        const modals =  this.loader.models.get('model')!;
        if(this.children.length === 0){

            //@ts-ignore
            modals.scene.traverse((child: any) => {

                if (child.isMesh) {

                    if(child.name === 'isoolated_plate_headstock_base'){
                        this.add(child.clone());
                    }
                    if(child.name === 'isoolated_plate_headstock_top'){
                        this.add(child.clone());
                    }
                }
            })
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
        });
    }
}