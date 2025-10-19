import AssetsLoader, {AssetDefinition} from '../../3d/AssetsLoader';
import * as THREE from "three";
import { House } from "../../configurator/Types";
import {SidePanel} from "./panels/SidePanel";
import {MathUtils} from "three";
import {ConfigRoof} from "../ConfigRoof";

export class FlatRoof extends ConfigRoof {
  name: string = "roof";
  roofType: string = "platdak";
  //public assets: AssetDefinition[] = [{ name: 'model_platdak', url: './assets/models/glb/all_roof_parts_buitenleven.glb' }]
  constructor(loader: AssetsLoader) {
    super(loader);

    this.validChild = [
      "gordingen_150x50x1m",
      "ringbalk_150x50x1m",
      "gordingen_150x50x200",
      "boeiplanken_20x200x1m",
      "dakbeschot_20x190x1m",
      "edpm_1000x1000x2",
      "roof_edge_corner",
      "roof_edge_1m",
    ]
  }

  loadAssets(){
    this.loader.add([{ name: 'model_platdak', url: './assets/models/glb/all_roof_parts_buitenleven.glb' }]);
  }
  initGeometries() {
    // super.initGeometries();
    if (!this.house){
      return
    }

    const firstModel =  this.loader.models.get('model_platdak') as any;
    if (!firstModel) {
      return;
    }

    const scene : any = firstModel.scene;
    this.add(scene);

    const houseWidth = this.house.width / 1000;
    const houseDepth = this.house.depth / 1000;
    const houseHeight = this.house.height / 1000;
    const houseColumnSize = this.house.column_size / 1000;
    const houseFrontCount = this.house.frontCount;
    const houseBack = this.house.roof.overhang.back / 1000;
    const houseFront = this.house.roof.overhang.front / 1000;
    const houseLeft = this.house.roof.overhang.left / 1000;
    const houseRight = this.house.roof.overhang.right / 1000;
    const aluminiumMaterial = new THREE.MeshStandardMaterial({
      color: 0xdcdcdc,
      metalness: 0.9,
      roughness: 0.2,
      name: "aluminium",
    });

    const roofMaterial = this.house.roof.customization;
    firstModel.scene.traverse((child: any) => {

      if (this.validChild.includes(child.name)) {


        child.visible = true;

        if (child.name === "roof_edge_1m") {
          const roof_edge_1m_left = child.clone();

          roof_edge_1m_left.position.x = -0.08 - (houseLeft - 0.5);
          roof_edge_1m_left.position.y = 0.14;
          roof_edge_1m_left.position.z = -houseDepth - 0.177 - (houseFront - 0.5);
          roof_edge_1m_left.rotation.x = Math.PI / 2;

          roof_edge_1m_left.scale.x = houseWidth + 0.16 + (houseLeft - 0.5)  + (houseRight - 0.5);
          this.add(roof_edge_1m_left);

          const roof_edge_1m_right = child.clone();
          roof_edge_1m_right.position.x = -0.08 - (houseLeft - 0.5);
          roof_edge_1m_right.position.y = 0.14;
          roof_edge_1m_right.position.z = 0.198  + (houseBack - 0.5);
          roof_edge_1m_right.rotation.x = Math.PI / 2;
          roof_edge_1m_right.scale.y = -1;
          roof_edge_1m_right.scale.x = houseWidth + 0.18  + (houseLeft - 0.5) + (houseRight - 0.5);
          this.add(roof_edge_1m_right);

          const roof_edge_1m_back_right = child.clone();
          roof_edge_1m_back_right.position.x = houseWidth + 0.177 + (houseRight - 0.5);
          roof_edge_1m_back_right.position.y = 0.14;
          roof_edge_1m_back_right.position.z = 0.10 + (houseBack - 0.5);
          roof_edge_1m_back_right.rotation.x = Math.PI / 2;
          roof_edge_1m_back_right.scale.x = -houseDepth - 0.177  - (houseBack - 0.5) - (houseFront - 0.5);
          roof_edge_1m_back_right.rotation.z = Math.PI / 2;
          this.add(roof_edge_1m_back_right);

          const roof_edge_1m_back_left = child.clone();
          roof_edge_1m_back_left.position.x = -0.177 - (houseLeft - 0.5);
          roof_edge_1m_back_left.position.y = 0.14;
          roof_edge_1m_back_left.position.z = 0.1 + (houseBack - 0.5);
          roof_edge_1m_back_left.rotation.x = Math.PI / 2;
          roof_edge_1m_back_left.scale.x = houseDepth + 0.18  + (houseFront - 0.5) + (houseBack - 0.5);
          roof_edge_1m_back_left.rotation.z = -Math.PI / 2;
          this.add(roof_edge_1m_back_left);

          if (roofMaterial[0] == 'metalic') {
            // Якщо матеріал "metalic", використовуємо aluminiumMaterial
            roof_edge_1m_left.material = aluminiumMaterial;
            roof_edge_1m_right.material = aluminiumMaterial;
            roof_edge_1m_back_right.material = aluminiumMaterial;
            roof_edge_1m_back_left.material = aluminiumMaterial;
          }
          child.visible = false;
        }

        if (child.name === "roof_edge_corner") {

          const roof_edge_corner_left = child.clone();
            roof_edge_corner_left.position.x = -0.177 - (houseLeft - 0.5);
            roof_edge_corner_left.position.y = 0.14;
            roof_edge_corner_left.position.z = -houseDepth - 0.177 - (houseFront - 0.5);
            roof_edge_corner_left.rotation.x = Math.PI / 2;
          this.add(roof_edge_corner_left);

          const roof_edge_corner_right = child.clone();
            roof_edge_corner_right.position.x = -0.177 - (houseLeft - 0.5);
            roof_edge_corner_right.position.y = 0.14;
            roof_edge_corner_right.position.z = 0.198 + (houseBack - 0.5);
            roof_edge_corner_right.rotation.x = Math.PI / 2;
            roof_edge_corner_right.scale.y = -1;
          this.add(roof_edge_corner_right);

          const roof_edge_corner_back_right = child.clone();
          roof_edge_corner_back_right.position.x = houseWidth + 0.177  + (houseRight - 0.5);
          roof_edge_corner_back_right.position.y = 0.14;
          roof_edge_corner_back_right.position.z = 0.198  + (houseBack - 0.5);
          roof_edge_corner_back_right.rotation.x = Math.PI / 2;
          roof_edge_corner_back_right.scale.x = -1;
          roof_edge_corner_back_right.scale.y = -1;
          this.add(roof_edge_corner_back_right);

          const roof_edge_corner_back_left = child.clone();
          roof_edge_corner_back_left.position.x = houseWidth + 0.177  + (houseRight - 0.5);
          roof_edge_corner_back_left.position.y = 0.14;
          roof_edge_corner_back_left.position.z = -houseDepth - 0.177  - (houseFront - 0.5);
          roof_edge_corner_back_left.rotation.x = Math.PI / 2;
          roof_edge_corner_back_left.scale.x = -1;
          this.add(roof_edge_corner_back_left);


          if (roofMaterial[0] == 'metalic') {
            // Якщо матеріал "metalic", використовуємо aluminiumMaterial
            roof_edge_corner_left.material = aluminiumMaterial;
            roof_edge_corner_right.material = aluminiumMaterial;
            roof_edge_corner_back_right.material = aluminiumMaterial;
            roof_edge_corner_back_left.material = aluminiumMaterial;
          }
          child.visible = false;
        }


        if (child.name === "edpm_1000x1000x2") {
            const clonedInsulation = child.clone();
            clonedInsulation.position.x = -0.17 - (houseLeft - 0.5);
            clonedInsulation.position.y = 0.17;
            clonedInsulation.position.z = 0.19 + (houseBack - 0.5);

            clonedInsulation.scale.x = houseWidth  + 0.34 + (houseLeft - 0.5) + (houseRight - 0.5)
            clonedInsulation.scale.z = houseDepth  + 0.36 + (houseFront - 0.5) + (houseBack - 0.5);
            this.add(clonedInsulation);
          child.visible = false;
        }

//ЦЕ БЕЗ UV
//         if (child.name === "dakbeschot_20x190x1m") {
//           const n1 = houseDepth / 0.19;
//           const n = Math.round(n1);
//           const scale_z = houseDepth / (n * 0.19);
//
//           const additionalFrontBeams = Math.round(houseFront / 0.19 ) - 2;
//           const additionalBackBeams = Math.round(houseBack / 0.19) - 2;
//
//           for (let i = 0; i < n + additionalFrontBeams; i++) {
//             const clonedChild = child.clone();
//             clonedChild.rotation.y = -Math.PI / 2;
//             clonedChild.scale.z = houseWidth + 0.34 + (houseLeft - 0.5) + (houseRight - 0.5);
//             clonedChild.scale.x = scale_z;
//             clonedChild.position.x = -0.17 - (houseLeft - 0.5);
//             clonedChild.position.y = 0.14;
//             clonedChild.position.z = -i * 0.18 - 0.2 ;
//             this.add(clonedChild);
//           }
//
//           for (let i = 1; i <= additionalBackBeams; i++) {
//             const clonedChild = child.clone();
//             clonedChild.rotation.y = -Math.PI / 2;
//             clonedChild.scale.z = houseWidth + 0.34 + (houseLeft - 0.5) + (houseRight - 0.5);
//             clonedChild.scale.x = scale_z + 0.2;
//             clonedChild.position.x = -0.17 - (houseLeft - 0.5);
//             clonedChild.position.y = 0.14;
//             clonedChild.position.z = i * 0.18 - 0.2;
//             this.add(clonedChild);
//           }
//           const lastBalk = child.clone();
//                 lastBalk.scale.z = houseWidth + 0.34  + (houseLeft - 0.5) + (houseRight - 0.5);
//                 lastBalk.scale.x = houseDepth / 2 - 0.16;
//                 lastBalk.position.z = -houseDepth - 0.16 - (houseFront - 0.5);
//                 lastBalk.position.x = -0.17  - (houseLeft - 0.5);
//                 lastBalk.position.y = 0.139;
//                 lastBalk.rotation.y = -Math.PI / 2;
//           this.add(lastBalk);
//
//           const firstBalk = child.clone();
//               firstBalk.scale.z = houseWidth + 0.34  + (houseLeft - 0.5) + (houseRight - 0.5);
//               firstBalk.position.x = -0.17  - (houseLeft - 0.5);
//               firstBalk.position.z = -0.009 + (houseBack - 0.5);
//               firstBalk.position.y = 0.139;
//               firstBalk.rotation.y = -Math.PI / 2;
//           this.add(firstBalk);
//
//           child.visible = false;
//         }

//ЦЕ З UV
        if (child.name === "dakbeschot_20x190x1m") {
          const n1 = houseDepth / 0.19;
          const n = Math.round(n1);
          const scale_z = houseDepth / (n * 0.19);

          const additionalFrontBeams = Math.round(houseFront / 0.19) - 2;
          const additionalBackBeams = Math.round(houseBack / 0.19) - 2;

          const predefinedOffsets = [
            { offsetX: 0.1, offsetY: 0.2 },
            { offsetX: 0.3, offsetY: 0.4 },
            { offsetX: 0.5, offsetY: 0.6 },
            { offsetX: 0.9, offsetY: 0.1 },
            { offsetX: 0.4, offsetY: 0.4 },
            { offsetX: 0.3, offsetY: 0.7 },
            { offsetX: 0.2, offsetY: 0.3 },
            { offsetX: 0.7, offsetY: 0.9 },
            { offsetX: 0.1, offsetY: 0.2 },
            { offsetX: 0.2, offsetY: 0.3 },
          ];

          const applyUVOffsets = (geometry: any, offsetX: any, offsetY: any) => {
            const uvAttribute = geometry.getAttribute("uv");
            for (let j = 0; j < uvAttribute.count; j++) {
              const u = uvAttribute.getX(j) + offsetX;
              const v = uvAttribute.getY(j) + offsetY;
              uvAttribute.setXY(j, u, v);
            }
            uvAttribute.needsUpdate = true;
          };

          for (let i = 0; i < n + additionalFrontBeams; i++) {
            const clonedGeometry = child.geometry.clone();
            const clonedChild = new THREE.Mesh(clonedGeometry, child.material.clone());

            clonedChild.rotation.y = -Math.PI / 2;
            clonedChild.scale.z = houseWidth + 0.34 + (houseLeft - 0.5) + (houseRight - 0.5);
            clonedChild.scale.x = scale_z;
            clonedChild.position.x = -0.17 - (houseLeft - 0.5);
            clonedChild.position.y = 0.14;
            clonedChild.position.z = -i * 0.18 - 0.2;

            const offsetIndex = (i % predefinedOffsets.length + predefinedOffsets.length) % predefinedOffsets.length;
            const { offsetX, offsetY } = predefinedOffsets[offsetIndex];
            applyUVOffsets(clonedGeometry, offsetX, offsetY);

            this.add(clonedChild);
          }

          for (let i = 1; i <= additionalBackBeams; i++) {
            const clonedGeometry = child.geometry.clone();
            const clonedChild = new THREE.Mesh(clonedGeometry, child.material.clone());

            clonedChild.rotation.y = -Math.PI / 2;
            clonedChild.scale.z = houseWidth + 0.34 + (houseLeft - 0.5) + (houseRight - 0.5);
            clonedChild.scale.x = scale_z + 0.2;
            clonedChild.position.x = -0.17 - (houseLeft - 0.5);
            clonedChild.position.y = 0.14;
            clonedChild.position.z = i * 0.18 - 0.2;

            const offsetIndex = (i % predefinedOffsets.length + predefinedOffsets.length) % predefinedOffsets.length;
            const { offsetX, offsetY } = predefinedOffsets[offsetIndex];
            applyUVOffsets(clonedGeometry, offsetX, offsetY);

            this.add(clonedChild);
          }

          const lastGeometry = child.geometry.clone();
          const lastBalk = new THREE.Mesh(lastGeometry, child.material.clone());
          lastBalk.scale.z = houseWidth + 0.34 + (houseLeft - 0.5) + (houseRight - 0.5);
          lastBalk.scale.x = houseDepth / 2 - 0.16;
          lastBalk.position.z = -houseDepth - 0.16 - (houseFront - 0.5);
          lastBalk.position.x = -0.17 - (houseLeft - 0.5);
          lastBalk.position.y = 0.139;
          lastBalk.rotation.y = -Math.PI / 2;

          applyUVOffsets(lastGeometry, 0.5, 0.5);
          this.add(lastBalk);

          // Оновлення UV для першої балки
          const firstGeometry = child.geometry.clone();
          const firstBalk = new THREE.Mesh(firstGeometry, child.material.clone());
          firstBalk.scale.z = houseWidth + 0.34 + (houseLeft - 0.5) + (houseRight - 0.5);
          firstBalk.position.x = -0.17 - (houseLeft - 0.5);
          firstBalk.position.z = -0.009 + (houseBack - 0.5);
          firstBalk.position.y = 0.139;
          firstBalk.rotation.y = -Math.PI / 2;

          applyUVOffsets(firstGeometry, 0.2, 0.3);
          this.add(firstBalk);

          child.visible = false;
        }

        if (child.name === "boeiplanken_20x200x1m") {
          const predefinedOffsets = [
            { offsetX: 0.7, offsetY: 0.1 },
            { offsetX: 0.2, offsetY: 0.3 },
            { offsetX: 0.5, offsetY: 0.6 },
            { offsetX: 0.1, offsetY: 0.2 },
            { offsetX: 0.3, offsetY: 0.4 },
            { offsetX: 0.3, offsetY: 0.4 },
            { offsetX: 0.3, offsetY: 0.4 },
          ];

          const applyUVOffsets = (geometry: any, offsetX: any, offsetY: any) => {
            const uvAttribute = geometry.getAttribute("uv");
            for (let j = 0; j < uvAttribute.count; j++) {
              const u = uvAttribute.getX(j) + offsetX;
              const v = uvAttribute.getY(j) + offsetY;
              uvAttribute.setXY(j, u, v);
            }
            uvAttribute.needsUpdate = true;
          };

          const applyUVWithOffsetIndex = (geometry: any, index: any) => {
            const { offsetX, offsetY } = predefinedOffsets[index];
            applyUVOffsets(geometry, offsetX, offsetY);
          };

          const childGeometry = child.geometry.clone();
          applyUVOffsets(childGeometry, 0.5, 0.5);
          child.scale.x = houseWidth + 0.32 + (houseLeft - 0.5) + (houseRight - 0.5);
          child.position.z = 0.17 + (houseBack - 0.5);
          child.position.y = -0.08;
          child.position.x = -0.17 - (houseLeft - 0.5);

          const child2 = child.clone();
          const child2Geometry = child2.geometry.clone();
          applyUVWithOffsetIndex(child2Geometry, 1); // Інше зміщення UV
          child2.geometry = child2Geometry;
          child2.scale.x = houseWidth + 0.38 + (houseLeft - 0.5) + (houseRight - 0.5);
          child2.position.z = 0.19 + (houseBack - 0.5);
          child2.position.y = -0.02;
          child2.position.x = -0.19 - (houseLeft - 0.5);
          this.add(child2);

          const clonedBalk = child.clone();
          const clonedBalkGeometry = clonedBalk.geometry.clone();
          applyUVWithOffsetIndex(clonedBalkGeometry, 2);
          clonedBalk.geometry = clonedBalkGeometry;
          clonedBalk.position.z = -(houseDepth + 0.17) - (houseFront - 0.5);
          clonedBalk.position.x = -0.17 - (houseLeft - 0.5);
          clonedBalk.position.y = -0.08;
          clonedBalk.scale.x = houseWidth + 0.32 + (houseLeft - 0.5) + (houseRight - 0.5);
          this.add(clonedBalk);

          const clonedBalk2 = clonedBalk.clone();
          const clonedBalk2Geometry = clonedBalk2.geometry.clone();
          applyUVWithOffsetIndex(clonedBalk2Geometry, 3);
          clonedBalk2.geometry = clonedBalk2Geometry;
          clonedBalk2.position.z = -(houseDepth + 0.19) - (houseFront - 0.5);
          clonedBalk2.position.x = -0.19 - (houseLeft - 0.5);
          clonedBalk2.position.y = -0.02;
          clonedBalk2.scale.x = houseWidth + (houseLeft - 0.5) + (houseRight - 0.5) + 0.38;
          this.add(clonedBalk2);

          const rotatedBalk = child.clone();
          const rotatedBalkGeometry = rotatedBalk.geometry.clone();
          applyUVWithOffsetIndex(rotatedBalkGeometry, 4);
          rotatedBalk.geometry = rotatedBalkGeometry;
          rotatedBalk.position.z = 0.17 + (houseBack - 0.5);
          rotatedBalk.position.x = -0.17 - (houseLeft - 0.5);
          rotatedBalk.position.y = -0.08;
          rotatedBalk.rotateY(Math.PI / 2);
          rotatedBalk.scale.x = houseDepth + 0.32 + (houseFront - 0.5) + (houseBack - 0.5);
          this.add(rotatedBalk);

          const rotatedBalk2 = rotatedBalk.clone();
          const rotatedBalk2Geometry = rotatedBalk2.geometry.clone();
          applyUVWithOffsetIndex(rotatedBalk2Geometry, 1);
          rotatedBalk2.geometry = rotatedBalk2Geometry;
          rotatedBalk2.position.x = -0.19 - (houseLeft - 0.5);
          rotatedBalk2.position.y = -0.02;
          rotatedBalk2.position.z = 0.19 + (houseBack - 0.5);
          rotatedBalk2.scale.x = houseDepth + 0.36 + (houseFront - 0.5) + (houseBack - 0.5);
          this.add(rotatedBalk2);

          const rotatedBalkBack = child.clone();
          const rotatedBalkBackGeometry = rotatedBalkBack.geometry.clone();
          applyUVWithOffsetIndex(rotatedBalkBackGeometry, 2);
          rotatedBalkBack.geometry = rotatedBalkBackGeometry;
          rotatedBalkBack.position.z = 0.19 + (houseBack - 0.5);
          rotatedBalkBack.position.x = houseWidth + (houseRight - 0.5) + 0.15;
          rotatedBalkBack.position.y = -0.08;
          rotatedBalkBack.rotateY(Math.PI / 2);
          rotatedBalkBack.scale.x = houseDepth + 0.36 + (houseFront - 0.5) + (houseBack - 0.5);
          this.add(rotatedBalkBack);

          const rotatedBalkBack2 = rotatedBalkBack.clone();
          const rotatedBalkBack2Geometry = rotatedBalkBack2.geometry.clone();
          applyUVWithOffsetIndex(rotatedBalkBack2Geometry, 3);
          rotatedBalkBack2.geometry = rotatedBalkBack2Geometry;
          rotatedBalkBack2.position.x = houseWidth + (houseRight - 0.5) + 0.17;
          rotatedBalkBack2.position.y = -0.02;
          rotatedBalkBack2.position.z = 0.19 + (houseBack - 0.5);
          rotatedBalkBack2.scale.x = houseDepth + 0.36 + (houseFront - 0.5) + (houseBack - 0.5);
          this.add(rotatedBalkBack2);
        }



        if (child.name === "ringbalk_150x50x1m") {
          child.scale.x = houseWidth + 0.002;
          child.position.z = -0.049;
          child.position.y = -0.15;
          child.position.x = -0.001;
          const clonedBalk = child.clone();
          clonedBalk.position.z = -(houseDepth + 0.001) ;
          this.add(clonedBalk);

          const distanceBetweenEdges = houseWidth - houseColumnSize + 0.049;
          const spaceBetweenBeams = distanceBetweenEdges / (houseFrontCount);

          // for (let i = 0; i < houseFrontCount + 1; i++) {
            const rotatedBalk = child.clone();
            //rotatedBalk.position.z = -0.2;
            rotatedBalk.position.z = -0.049;
            rotatedBalk.rotateY(Math.PI / 2);
            rotatedBalk.scale.x = houseDepth - 0.1;

            this.add(rotatedBalk);

          const rotatedBalkBack = child.clone();
          rotatedBalkBack.position.z = -0.049;
          rotatedBalkBack.position.x = houseWidth - 0.049 ;
          // rotatedBalkBack.position.x = 0.075;
          rotatedBalkBack.rotateY(Math.PI / 2);
          rotatedBalkBack.scale.x = houseDepth - 0.09;

          this.add(rotatedBalkBack);
          // }
        }

        if (child.name === "gordingen_150x50x1m") {
          const rafterCount = Math.ceil((houseWidth - 0.05) / 0.705); // Кількість балок по ширині
          const distanceBetween = (houseWidth - 0.15) / (rafterCount - 1); // Відстань між балками

          // Заздалегідь визначені зміщення UV
          const predefinedOffsets = [
            { offsetX: 0.1, offsetY: 0.2 },
            { offsetX: 0.3, offsetY: 0.4 },
            { offsetX: 0.5, offsetY: 0.6 },
            { offsetX: 0.7, offsetY: 0.1 },
            { offsetX: 0.2, offsetY: 0.3 },
          ];

          // Функція для оновлення UV-координат
          const applyUVOffsets = (geometry: any, offsetX: any, offsetY: any) => {
            const uvAttribute = geometry.getAttribute("uv");
            for (let j = 0; j < uvAttribute.count; j++) {
              const u = uvAttribute.getX(j) + offsetX;
              const v = uvAttribute.getY(j) + offsetY;
              uvAttribute.setXY(j, u, v);
            }
            uvAttribute.needsUpdate = true;
          };

          for (let i = 0; i < rafterCount; i++) {
            const clonedGeometry = child.geometry.clone();
            const clonedBeam = new THREE.Mesh(clonedGeometry, child.material.clone());

            clonedBeam.position.x = i * distanceBetween + 0.05; // Розташування по осі X
            clonedBeam.position.z = 0.170 + (houseBack - 0.5); // Зміна позиції по осі Z
            clonedBeam.position.y = 0.001;
            clonedBeam.scale.x = houseDepth + (houseFront - 0.5) + (houseBack - 0.5) + 0.32; // Масштабування по осі X
            clonedBeam.rotation.y = THREE.MathUtils.degToRad(90);

            // Вибір UV-офсету зі списку
            const offsetIndex = (i % predefinedOffsets.length + predefinedOffsets.length) % predefinedOffsets.length;
            const { offsetX, offsetY } = predefinedOffsets[offsetIndex];
            applyUVOffsets(clonedGeometry, offsetX, offsetY);

            this.add(clonedBeam);
          }

          const clonedLeft = child.clone();
          clonedLeft.position.x = -0.15 - (houseLeft - 0.5);
          clonedLeft.position.z = -0.025;
          clonedLeft.scale.x = houseWidth + 0.3 + (houseLeft - 0.5) + (houseRight - 0.5);
          this.add(clonedLeft);

          const clonedRight = child.clone();
          clonedRight.position.x = -0.15 - (houseLeft - 0.5);
          clonedRight.position.z = -houseDepth -0.025 ;
          clonedRight.scale.x = houseWidth + 0.3 + (houseLeft - 0.5) + (houseRight - 0.5);
          this.add(clonedRight);

          child.visible = false;
        }


        // if (child.name === "gordingen_150x50x200") {
        //   const houseLeftShirt = (houseLeft * 1000) / 200;
        //   const houseRightShirt = (houseRight * 1000) / 200;
        //   const rafterCount = Math.ceil((houseDepth - 0.05) / 0.705); // Кількість балок по всій ширині
        //   const distanceBetween = (houseDepth - 0.15) / (rafterCount - 1.19); // Відстань між балками
        //
        //   for (let i = 0; i < rafterCount; i++) {
        //     const clonedBeam = child.clone();
        //     clonedBeam.position.z = i * -distanceBetween - 0.001; // Розташування по осі X
        //     clonedBeam.position.x = 0.05; // Позиція по осі Z
        //     //clonedBeam.scale.x = -houseLeftShirt + 1.5;
        //     clonedBeam.scale.x = -houseLeftShirt + 1.5;
        //     this.add(clonedBeam);
        //
        //     const clonedBeamMirrored = child.clone();
        //     clonedBeamMirrored.position.z = i * -distanceBetween - 0.001; // Розташування по осі X
        //     clonedBeamMirrored.position.x = houseWidth - 0.05;
        //     clonedBeamMirrored.scale.x = houseRightShirt - 1.5;
        //     this.add(clonedBeamMirrored);
        //   }
        //
        //   child.visible = false;
        // }

        if (child.name === "gordingen_150x50x200") {
          const houseLeftShirt = (houseLeft * 1000) / 200;
          const houseRightShirt = (houseRight * 1000) / 200;
          const rafterCount = Math.ceil((houseDepth - 0.05) / 0.705); // Кількість балок по всій ширині
          const distanceBetween = (houseDepth - 0.15) / (rafterCount - 1.19); // Відстань між балками

          for (let i = 1; i < rafterCount - 1; i++) { // Починаємо з 1 і завершуємо на rafterCount - 1
            const clonedBeam = child.clone();
            clonedBeam.position.z = i * -distanceBetween - 0.001; // Розташування по осі X
            clonedBeam.position.x = 0.05; // Позиція по осі Z
            clonedBeam.scale.x = -houseLeftShirt + 1.5;
            this.add(clonedBeam);

            const clonedBeamMirrored = child.clone();
            clonedBeamMirrored.position.z = i * -distanceBetween - 0.001; // Розташування по осі X
            clonedBeamMirrored.position.x = houseWidth - 0.05;
            clonedBeamMirrored.scale.x = houseRightShirt - 1.5;
            this.add(clonedBeamMirrored);
          }

          child.visible = false;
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

  setCustomization(customizationList: string[]) {
    this.customization = customizationList;
    const firstModel = this.loader.models.get('model') as any;

    if (!firstModel) {
      return;
    }

  }
  update(house: House) {
    this.house = house;

 // Перезавантажуємо геометрії з новими розмірами будинку
    this.initGeometries();
    this.setCustomization(this.customization);
  }
}