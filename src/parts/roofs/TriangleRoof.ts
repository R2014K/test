import * as THREE from 'three';
import { House } from "../../configurator/Types";
import AssetsLoader from '../../3d/AssetsLoader';

export class TriangleRoof extends THREE.Object3D {
  public house: House;
  public loader: AssetsLoader;
  public models: THREE.Mesh[] = [];

  public camera: THREE.PerspectiveCamera;
  public scene: THREE.Scene;
  public renderer: THREE.WebGLRenderer;
  name: string = "roof";
  roofType: string = "platdak" || "tiles" || "red tiles";
  //roofType: string = "tiles";

  constructor(house: House, scale: THREE.Vector3, loader: AssetsLoader) {
    super();
    this.house = house;
    this.roofType = "platdak" || "tiles" || "red tiles";
    //   this.roofType = "tiles";
    this.loader = loader;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.set(0, 5, 10); // Встановіть позицію камери

    this.renderer = new THREE.WebGLRenderer();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(this.renderer.domElement);

    const light = new THREE.AmbientLight(0xffffff, 1);
    this.scene.add(light);

    this.loader.add({ name: 'model', url: './assets/models/glb/all_roof_parts.glb' });

    this.loader.once('complete', () => {
      this.loader.models.get('model');
      this.initGeometries();
      this.animate();
    });

    this.loader.load();
  }

  getIsolatedPlateRarter(houseDepth: number): string {
    if (houseDepth <= 3) {
      return 'isolated_plate_rarter_3000';
    } else if (houseDepth <= 3.5) {
      return 'isolated_plate_rarter_3500';
    } else if (houseDepth <= 4) {
      return 'isolated_plate_rarter_4000';
    } else if (houseDepth <= 4.5) {
      return 'isolated_plate_rarter_4500';
    } else if (houseDepth <= 5) {
      return 'isolated_plate_rarter_5000';
    } else if (houseDepth <= 5.5) {
      return 'isolated_plate_rarter_5500';
    } else {
      return 'isolated_plate_rarter_6000';
    }
  }

  getIsolatedPlateHeadstock(houseDepth: number): string {
    if (houseDepth <= 3) {
      return 'isoolated_plate_headstock_3000';
    } else if (houseDepth <= 3.5) {
      return 'isoolated_plate_headstock_3500';
    } else if (houseDepth <= 4) {
      return 'isoolated_plate_headstock_4000';
    } else if (houseDepth <= 4.5) {
      return 'isoolated_plate_headstock_4500';
    } else if (houseDepth <= 5) {
      return 'isoolated_plate_headstock_5000';
    } else if (houseDepth <= 5.5) {
      return 'isoolated_plate_headstock_5500';
    } else {
      return 'isoolated_plate_headstock_6000';
    }
  }

  getIsolatedPlatePurlin(houseDepth: number): string {
    if (houseDepth <= 3) {
      return 'purlin_3000';
    } else if (houseDepth <= 3.5) {
      return 'purlin_3500';
    } else if (houseDepth <= 4) {
      return 'purlin_4000';
    } else if (houseDepth <= 4.5) {
      return 'purlin_4500';
    } else if (houseDepth <= 5) {
      return 'purlin_5000';
    } else if (houseDepth <= 5.5) {
      return 'purlin_5500';
    } else {
      return 'purlin_6000';
    }
  }

  initGeometries() {
    const firstModel =  this.loader.models.get('model') as any;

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

    scene.traverse((child: any) => {
      if (child.isMesh) {
        if (child.name === "balk_roof" ||
            child.name === "balk_roof_start" ||
            child.name === "balk_roof_end" ||
            child.name === this.getIsolatedPlateHeadstock(houseDepth) ||
            child.name === this.getIsolatedPlateRarter(houseDepth) ||
            child.name === this.getIsolatedPlatePurlin(houseDepth)) {

          child.visible = true;

          if (child.name === "balk_roof") {
            child.scale.x = houseWidth;
            child.position.z = -0.1;
            child.position.y = houseHeight;

            const clonedBalk = child.clone();
            clonedBalk.position.z = -(houseDepth - 0.1);
            this.add(clonedBalk);

            const distanceBetweenEdges = houseWidth - houseColumnSize;
            const spaceBetweenBeams = distanceBetweenEdges / (houseFrontCount);

            for (let i = 0; i < houseFrontCount + 1; i++) {
              const rotatedBalk = child.clone();
              rotatedBalk.position.z = -0.2;
              rotatedBalk.position.x = i * spaceBetweenBeams + 0.1;
              rotatedBalk.rotateY(Math.PI / 2);
              rotatedBalk.scale.x = houseDepth - 0.4;

              this.add(rotatedBalk);
            }

          }

          if (child.name === "balk_roof_start") {
            child.position.z = -0.1;
            child.position.y = houseHeight;

            const clonedBalkZ = child.clone();
            clonedBalkZ.position.z = -(houseDepth - 0.1);

            this.add(clonedBalkZ);
          }

          if (child.name === "balk_roof_end") {
            child.position.z = - 0.1;
            child.position.y = houseHeight;

            const clonedBalk = child.clone();
            clonedBalk.position.z = -(houseDepth - 0.1);
            clonedBalk.position.x = houseWidth;
            clonedBalk.scale.x *= 1;

            this.add(clonedBalk);

            const mirroredBalkStart = child.clone();
            mirroredBalkStart.position.z = -0.1 ;
            mirroredBalkStart.position.x = houseWidth;
            mirroredBalkStart.scale.x *= 1;
            this.add(mirroredBalkStart);
          }

          if (child.name === this.getIsolatedPlateHeadstock(houseDepth)) {
            const meshBox = new THREE.Box3().setFromObject(child);
            const meshSize = new THREE.Vector3();
            meshBox.getSize(meshSize);

            child.position.z = -houseDepth / 2;
            child.position.y = houseHeight;
          }

          if (child.name === this.getIsolatedPlateRarter(houseDepth)) {
            const meshBox = new THREE.Box3().setFromObject(child);
            const meshSize = new THREE.Vector3();
            meshBox.getSize(meshSize);

            child.position.z = -houseDepth / 2;
            child.position.y = houseHeight;

            const distanceBetweenEdges = houseWidth - houseColumnSize; // Загальна відстань між першою і останньою балкою
            const spaceBetweenBeams = distanceBetweenEdges / (houseFrontCount); // Пропорційний розподіл між балками

            for (let i = 0; i < houseFrontCount + 1; i++) {
              const clonedBeam = child.clone();
              clonedBeam.position.copy(child.position);
              clonedBeam.position.x = i * spaceBetweenBeams;

              this.add(clonedBeam);
            }
          }

          if (child.name === this.getIsolatedPlatePurlin(houseDepth)) {
            child.position.z = -houseDepth / 2;
            child.position.y = houseHeight;
            child.position.x = 0.2;
            child.scale.x = houseWidth - 0.4;
          }

        } else {
          child.visible = false;
        }
      }
    });
  }


  logObjects() {
    this.models.forEach((model, index) => {
    });
  }

  animate() {
    requestAnimationFrame(() => this.animate()); // Виклик анімації

    // Рендеринг сцени
    this.renderer.render(this.scene, this.camera);
  }

  update() {
    // Очистка старих мешів даху зі сцени
    while (this.children.length > 0) {
      this.remove(this.children[0]);
    }

    // Перезавантажуємо геометрії з новими розмірами будинку
    this.initGeometries();
    this.logObjects();
  }
}