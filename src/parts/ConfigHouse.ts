import * as THREE from 'three';
import { ColumnConfig, HouseConfig, PointConfig, WallSectionConfig } from '../3d/Types';
import AssetsLoader from '../3d/AssetsLoader';
import { Column, House } from '../configurator/Types';
import HouseWall from './HouseWall';
import { loadJSON } from '../Utils';
import { ConfigRoof } from './ConfigRoof';
import { FlatRoof } from './roofs/FlatRoof';
import { TilesRoof } from './roofs/TilesRoof';
import { RedTilesRoof } from './roofs/RedTilesRoof';
import { TriangleRoof } from './roofs/TriangleRoof';
import ConfigColumn from './ConfigColumn';
import HouseColumn from './HouseColumn';
import ConfigGutter from './ConfigGutter';

class ConfigHouse extends THREE.Object3D {
    objects: Map<string, THREE.Object3D> = new Map();
    loader?: AssetsLoader;

    columns: HouseColumn[] = [];
    walls: HouseWall[] = [];

    wallBoxes: THREE.Mesh[] = [];
    wallBoxParent: THREE.Group = new THREE.Group();

    house?: House;
    houseScale: number = 0.001;
    roof: ConfigRoof | null = null;

    gutters: ConfigGutter[] = [];

    wallsInited = false;
    columnsInited = false;

    init(config: HouseConfig, assets: AssetsLoader) {
        config.materials?.forEach((material) => assets.createMaterial(material));
        config.meshes?.forEach((mesh) => this.addObject(assets.createMesh(mesh)));
        config.objects?.forEach((obj) => this.addObject(assets.createObject(obj)));

        //this.columnName = config.column.object;
        //this.columnInitial = config.column.initial;

        this.loader = assets;
        const sectionPromises = config.sections.map((url) => loadJSON(url));
        Promise.all(sectionPromises).then((sections) => {
            HouseWall.addTypes(sections);
            this.wallsInited = true;
            if (this.house) {
                this.setHouse(this.house, this.houseScale);
            }
        });

        const columnPromises = config.columns.map((url) => loadJSON(url));
        Promise.all(columnPromises).then((columns) => {
            HouseColumn.addTypes(columns);
            this.columnsInited = true;
            if (this.house) {
                this.setHouse(this.house, this.houseScale);
            }
        });

        this.add(this.wallBoxParent);
    }

    addObject(obj?: THREE.Object3D) {
        if (!obj || !obj.name) {
            return;
        }

        this.objects.set(obj.name, obj);
    }

    setHouse(house: House, scale = 0.001) {
        this.house = house;
        this.houseScale = scale;

        if (!this.wallsInited || !this.columnsInited) { return; }

        this.updateColumns(house, scale);
        this.updateWalls(house, scale);

        this.updateRoof(house);
        this.updateGutters(house);
    }

    updateColumns(house: House, scale = 0.001) {
        // Unused columns will be hidden and removed after
        this.columns.forEach((c) => (c.visible = false));

        house.columns.forEach((cc) => {
            let column = this.columns.find((c) => c.data?.id === cc.id);
            if (!column) { column = this.addColumn(); }
            column.visible = true;

            const posX = house.frontLength.slice(0, cc.coord.x).reduce(
                (len, wallLength) => len + wallLength,
                house.column_size * cc.coord.x
            );
            const posZ = house.sideLength.slice(0, cc.coord.y).reduce(
                (len, wallLength) => len + wallLength,
                house.column_size * cc.coord.y
            );
            column.position.set(posX * scale, 0, posZ * -scale);
            column.update(cc, house, scale);
        });

        this.columns.forEach((c) => {
            if (c.visible) { return; }

            this.removeColumn(c);
        });
    }

    updateWalls(house: House, scale: number = 0.001){
        /// Write down length of wall on each side
        // const front = new Array<number>(house.frontCount);
        // const side = new Array<number>(house.sideCount);
        this.walls.forEach((w) => w.visible = false);
        this.wallBoxes.forEach((b) => b.visible = false);

        house.walls.forEach((wc) => {
            let wall = this.walls.find((w) => w.data?.id === wc.id);
            if (!wall) { wall = this.addWall(); }
            wall.visible = true;
            const dirX = wc.end.x - wc.start.x;
            const dirY = wc.end.y - wc.start.y;

            // Calculate position of house wall
            const posX = house.frontLength.slice(0, wc.start.x).reduce(
                (len, wallLength) => len + wallLength,
                house.column_size * (wc.start.x + 1)
            );
            const posZ = house.sideLength.slice(0, wc.start.y).reduce(
                (len, wallLength) => len + wallLength,
                house.column_size * (wc.start.y + 1)
            );
            wall.position.set(posX * scale, 0, posZ * -scale);

            if (dirX === 1) {
                wall.rotation.y = Math.PI * 0;
                wall.position.z += house.column_size * 0.5 * scale;
            } else if (dirX === -1) {
                wall.rotation.y = Math.PI * 1;
                wall.position.z += house.column_size * 0.5 * scale;
                wall.position.x -= house.column_size * scale;
            }
            if (dirY === 1) {
                wall.rotation.y = Math.PI * 0.5;
                wall.position.x -= house.column_size * 0.5 * scale;
            } else if (dirY === -1) {
                wall.rotation.y = Math.PI * 1.5;
                wall.position.x -= house.column_size * 0.5 * scale;
                wall.position.z += house.column_size * scale;
            }
            wall.update(wc, house);

            let box = this.wallBoxes.find((b) => b.name === `${wc.id}`);
            if (!box) {
                box = this.addWallBox();
                box.name = `${wc.id}`;
            }
            box.visible = true;
            box.position.copy(wall.position);
            box.rotation.copy(wall.rotation);
            box.scale.z = (house.column_size + 30) * scale;
            box.scale.y = house.height * scale;
            let length = 1;
            if (dirX === 1) {
                length = house.frontLength[wc.start.x];
                box.position.x -= house.column_size * 0.5 * scale;
            } else if (dirX === -1) {
                length = house.frontLength[wc.end.x];
                box.position.x += house.column_size * 0.5 * scale;
            }
            if (dirY === 1) {
                length = house.sideLength[wc.start.y];
                box.position.z += house.column_size * 0.5 * scale;
            } else if (dirY === -1) {
                length = house.sideLength[wc.end.y];
                box.position.z -= house.column_size * 0.5 * scale;
            }
            length += house.column_size;
            box.scale.x = length * scale;
        });
        this.walls.forEach((w) => {
            if (w.visible) { return; }

            this.removeWall(w);
        });
        this.wallBoxes.forEach((b) => {
            if (b.visible) { return; }

            this.removeWallBox(b);
        });
    }

    updateRoof(house: House, scale = 0.001){
        if (!this.roof || this.roof.type !== house.roof.type) {
            if (this.roof){
                this.remove(this.roof);
            }

            // if (house.roof.type === "platdak") {
            //     this.roof = new FlatRoof(this.loader!);
            // } else if (house.roof.material === "tiles") {
            //     this.roof = new TilesRoof(this.loader!);
            // } else if (house.roof.material === "red tiles") {
            //     this.roof = new RedTilesRoof(this.loader!);
            // } else {
                this.roof = new ConfigRoof(this.loader!);
            // }
            this.add(this.roof);
        }
        // console.log(house, 'вся конфігурація будинку, логіка')
        this.roof.position.y = house.height * scale;
        this.roof.update(house);
    }

    updateGutters(house: House, scale = 0.001){
        if (!this.loader) { return; }
        
        for (let i = 0; i < house.gutters.length; ++i) {
            const gutter = this.gutters[i] ?? this.addGutter();
            gutter.update(house.gutters[i], house);
            if (i === 1) {
                gutter.scale.z = -1;
                gutter.position.z = -house.depth * scale;
            }
            gutter.visible = house.gutters[i].enabled ?? false;
        }
        for (let i = this.gutters.length - 1; i >= house.gutters.length; --i) {
            this.removeGutter(this.gutters[i]);
        }
    }

    addColumn(){
        const column = new HouseColumn();
        column.init(this.loader!);
        this.columns.push(column);
        this.add(column);

        return column;
    }

    addWall(){
        const wall = new HouseWall();
        wall.init(this.loader!);
        this.walls.push(wall);
        this.add(wall);

        return wall;
    }

    addWallBox(){
        const geom = new THREE.BoxGeometry(1, 1, 1);
        geom.translate(0.5, 0.5, 0);
        const mat = new THREE.MeshBasicMaterial({
            color: 0xff0000,
            transparent: true,
            opacity: 0
        });
        const box = new THREE.Mesh(geom, mat);
        this.wallBoxes.push(box);
        this.wallBoxParent.add(box);

        return box;
    }

    addGutter(){
        const gutter = new ConfigGutter();
        gutter.init(this.loader!);
        this.gutters.push(gutter);
        this.add(gutter);

        return gutter;
    }

    removeColumn(column: HouseColumn) {
        this.columns.splice(this.columns.indexOf(column), 1);
        this.remove(column);
    }

    removeWall(wall: HouseWall) {
        this.walls.splice(this.walls.indexOf(wall), 1);
        this.remove(wall);
    }

    removeWallBox(box: THREE.Mesh) {
        this.wallBoxes.splice(this.wallBoxes.indexOf(box), 1);
        this.wallBoxParent.remove(box);
        box.geometry.dispose();
        const mat = box.material as THREE.MeshBasicMaterial;
        mat.dispose();
    }

    removeGutter(gutter: ConfigGutter){
        this.gutters.splice(this.gutters.indexOf(gutter), 1);
        this.remove(gutter);
    }
}

export default ConfigHouse;
