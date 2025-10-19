import { ElementsConfig } from './../3d/Types';
import * as THREE from "three";
import { House } from "../configurator/Types";
import { loadJSON } from "../Utils";
import AssetsLoader from '../3d/AssetsLoader';

export class Roof extends THREE.Object3D {
  roof: THREE.Object3D | null = null;
  initScale: number;
  name: string = "roof";

  horizontalRods: THREE.Object3D[];
  horizontalRodsGroup: THREE.Group;

  underRods: THREE.Object3D[] = [];
  underRodsGroup: THREE.Group = new THREE.Group();

  house: House;
  woodMap: THREE.Texture | null = null;
  woodMap90: THREE.Texture | null = null;
  darkWoodMap: THREE.Texture | null = null;
  upperRodWidth: number = 150;
  roofType: string = "platdak";
  loader: AssetsLoader;
  constructor(house: House, scale = 0.001, loader: AssetsLoader) {
    super();
    this.house = house;
    this.loader = loader;
    this.initScale = scale;
    this.horizontalRods = [];
    this.horizontalRodsGroup = new THREE.Group();
    loadJSON("./configs/3d/roofs/plaatdak.json").then(
        (plaatDak: ElementsConfig) => {
          plaatDak.textures?.forEach((tc) => this.loader.add(tc));
          this.loader.once("complete", () => {
            this.woodMap = this.loader.textures.get("wood")!;
            this.woodMap90 = this.loader.textures.get("wood90")!;
            this.woodMap.wrapS = THREE.RepeatWrapping;
            this.woodMap.wrapT = THREE.RepeatWrapping;
            this.woodMap90.wrapS = THREE.RepeatWrapping;
            this.woodMap90.wrapT = THREE.RepeatWrapping;
            this.darkWoodMap = this.loader.textures.get("darkWood")!;
            this.darkWoodMap.wrapS = THREE.RepeatWrapping;
            this.darkWoodMap.wrapT = THREE.RepeatWrapping;
            this.initHorizontalRods()
          });
          this.loader.load();
        }
      );
  }

  calculatePositionsEqual(line_width: number, distance_between_items: number) {
    // Calculate the number of items that can fit within the given width
    let n_items = Math.floor(line_width / distance_between_items) + 1;

    // Generate the positions
    let positions = [];
    for (let i = 0; i < n_items; i++) {
      positions.push(i * distance_between_items);
    }

    // Ensure that the last item is exactly at the end of the line
    if (positions[positions.length - 1] !== line_width) {
      positions[positions.length - 1] = line_width;
    }

    return positions;
  }

  calculateSupportPositions(
    totalDistance: number,
    supportWidth: number,
    maxInner: number,
    type: string
  ) {
    const positions = [];
    const scaledDistance = totalDistance * this.initScale;
    const scaledSupportWidth = supportWidth * this.initScale;
    const scaledInner = maxInner * this.initScale;
    const effectiveDistance = scaledSupportWidth + scaledInner;
    let currentPosition = 0;
    positions.push(currentPosition);

    // Calculate positions for intermediate rods
    if (type === "default") {
      const numberOfRods = Math.floor(scaledDistance / effectiveDistance);

      // Calculate the actual distance between rods to distribute them evenly
      const actualDistanceBetweenRods = scaledDistance / (numberOfRods + 1);

      for (let i = 0; i <= numberOfRods; i++) {
        positions.push(i * actualDistanceBetweenRods - scaledSupportWidth / 2);
      }

      return positions;
    } else {
      const numberOfRods =
        Math.floor(scaledDistance / (scaledSupportWidth + scaledInner)) + 1;
      const totalEffectiveDistance =
        scaledDistance - scaledSupportWidth * numberOfRods;
      const actualDistanceBetweenRods =
        totalEffectiveDistance / (numberOfRods - 1);

      const positions = [];
      let currentPosition = 0;

      for (let i = 0; i < numberOfRods; i++) {
        positions.push(currentPosition);
        currentPosition += scaledSupportWidth + actualDistanceBetweenRods;
      }

      return positions;
    }
  }

  getSupport() {
    const geometry = new THREE.BoxGeometry(
      this.initScale,
      this.house.column_size * this.initScale,
      this.initScale,
      10
    );

    const mat = new THREE.MeshStandardMaterial({
      side: THREE.DoubleSide,
      color: new THREE.Color(0xffffff),
      map: this.woodMap,
    });

    const mesh = new THREE.Mesh(geometry, mat);
    return mesh;
  }

  getRod(type: string) {
    const geometry = new THREE.BoxGeometry(
      this.initScale,
      type === "bottom" ? 200 * this.initScale : this.initScale,
      this.initScale,
      10
    );

    const mat = new THREE.MeshStandardMaterial({
      side: THREE.DoubleSide,
      color: new THREE.Color(0xffffff),
      map: this.woodMap,
    });

    const mesh = new THREE.Mesh(geometry, mat);
    return mesh;
  }

  initAllRods() {
    if (!this.roof) {return;}
      this.horizontalRods.forEach((rod) => this.horizontalRodsGroup.add(rod));
      this.add(this.horizontalRodsGroup);
  }

  initHorizontalRods() {
    const rodHorizontal = this.getRod("horizontal");
      for (let index = 0; index < 4; index++) {
        const copyHorizontal = rodHorizontal.clone();
        copyHorizontal.name = "horizontal" + index;
        this.horizontalRods.push(copyHorizontal);
      }
      this.changeHorizontalRodSpec();
  }

  changeHorizontalRodSpec() {
    const rodsGroup = this.horizontalRods;
    rodsGroup.forEach((rod, index) => {
      rod.scale.y = this.house.column_size;
      switch (index) {
        case 0:
          rod.scale.x = this.house.width;
          rod.scale.z = this.house.column_size;
          break;
        case 1:
          rod.scale.x = this.house.width;
          rod.scale.z = this.house.column_size;
          break;
        case 2:
          rod.scale.x = this.house.column_size;
          rod.scale.z = this.house.depth - this.house.column_size * 2;
          break;
        case 3:
          rod.scale.x = this.house.column_size;
          rod.scale.z = this.house.depth - this.house.column_size * 2;
          break;
      }
      switch (index) {
        case 0:
          rod.position.z =
            -(this.house.depth * this.initScale) / 2 +
            (this.house.column_size * this.initScale) / 2;
          break;
        case 1:
          rod.position.z =
            (this.house.depth * this.initScale) / 2 -
            (this.house.column_size * this.initScale) / 2;
          break;
        case 2:
          rod.position.x =
            (this.house.width * this.initScale) / 2 -
            (this.house.column_size * this.initScale) / 2;
          break;
        case 3:
          rod.position.x =
            -(this.house.width * this.initScale) / 2 +
            (this.house.column_size * this.initScale) / 2;
          break;
      }
      rod.position.y =
        -200 * this.initScale + (-this.house.column_size * this.initScale) / 2;
    });
  }

  changeSpec() {
    if (!this.roof) {
      return;
    }
    this.position.y =
      this.house.height * this.initScale +
      200 * this.initScale +
      this.house.column_size * this.initScale;
    this.position.x = (this.house.width * this.initScale) / 2;
    this.position.z = -(this.house.depth * this.initScale) / 2;
    this.changeHorizontalRodSpec();
  }
}
