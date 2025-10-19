import * as THREE from 'three';
import { Column, ColumnData, House } from '../configurator/Types';
import ConfigColumn from './ConfigColumn';
import AssetsLoader from '../3d/AssetsLoader';
import { ColumnConfig } from '../3d/Types';

class HouseColumn extends THREE.Object3D {
    data?: Column;
    column?: ConfigColumn;
    loader?: AssetsLoader;

    house?: House;
    houseScale: number = 0.001;

    init(loader: AssetsLoader) {
        this.loader = loader;
    }

    update(data: Column, house: House, scale: number = 0.001){
        this.data = data
        this.house = house;
        this.houseScale = scale;

        // if (!this.column) {
        //     this.column = this.createColumn(data);
        // } else {
        //     if (this.column.config?.type !== data.type) {
        //         this.remove(this.column);
        //         this.column = this.createColumn(data);
        //     }
        //     if (!this.column) { return; }
        // }
        //
        // this.column!.setSize(house.column_size, house.height, scale);
    }

    // createColumn(config: Column) {
    //     const type = HouseColumn.types.find((tc) => tc.type === config.type);
    //     const data = HouseColumn.data.find((c) => c.type === config.type);
    //     if (!type) {
    //         console.warn(`Column with type '${config.type}' hasn't visual config`);
    //         return;
    //     }
    //     if (!data) {
    //         console.warn(`Column with type '${config.type}' hasn't data`);
    //         return;
    //     }
    //
    //     if (!this.loader) { return; }
    //
    //     const column = new ConfigColumn(data);
    //
    //     if (type.models) { this.loader.add(type.models); }
    //     if (type.textures) { this.loader.add(type.textures); }
    //     this.loader.once("complete", () => {
    //         column.init(type, this.loader!);
    //     });
    //     this.loader.load();
    //     this.add(column);
    //
    //     return column;
    // }

    static types: ColumnConfig[] = [];
    static data: ColumnData[] = [];

    static addType(column: ColumnConfig){
        if (this.types.find((tc) => tc.type === column.type)) { return; }
        this.types.push(column);
    }

    static addTypes(columns: ColumnConfig[]){
        columns.forEach((column) => {
            if (this.types.find((tc) => tc.type === column.type)) { return; }
            this.types.push(column);
        });
    }

    static addData(configs: ColumnData[]){
        configs.forEach((data) => {
            if (this.data.find((d) => d.type === data.type)) { return; }
            this.data.push(data);
        });
    }
}

export default HouseColumn;
