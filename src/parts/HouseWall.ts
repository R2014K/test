import * as THREE from 'three';
import { Align, getWallLength, House, Wall, WallSection, WallSectionData } from '../configurator/Types';
import ConfigWallSection from './ConfigWallSection';
import { WallSectionConfig } from '../3d/Types';
import AssetsLoader from '../3d/AssetsLoader';

class HouseWall extends THREE.Object3D {
    data?: Wall;
    sections: ConfigWallSection[] = [];
    loader?: AssetsLoader;

    house?: House;
    houseScale: number = 0.001;

    init(loader: AssetsLoader){
        this.loader = loader;
    }

    /**
     * Update all elements of wall
     */
    update(data: Wall, house: House, scale: number = 0.001){
        this.data = data;
        this.house = house;
        this.houseScale = scale;

        const length = getWallLength(data, house);
        let x = data.sections_align === Align.LEFT ? 0 : length * scale;

        this.sections.forEach((s)=> s.visible = false);
        data.sections.forEach((sc, i) => {
            let section: ConfigWallSection | undefined = this.sections[i];
            if (!section) { 
                section = this.addSection(sc);
            } else if (section.config?.type !== sc.type) {
                this.removeSection(section);
                section = this.addSection(sc, i);
            }
            if (!section) { return; }

            section.setCustomizations(sc.customization);
            section.setSize(sc.length, house.height, house.column_size, scale);
            if (data.sections_align === Align.LEFT) {
                section.position.x = x;
                x += sc.length * scale; 
            } else { // Align.RIGHT
                section.position.x = x - sc.length * scale;
                x -= sc.length * scale;
            }
            section.visible = true;
        });
        this.sections.forEach((s) => {
            if (s.visible) { return; }
            this.removeSection(s);
        });
    }

    addSection(config: WallSection, at: number = -1) {
        const type = HouseWall.types.find((tc) => tc.type === config.type);
        const data = HouseWall.data.find((d) => d.type === config.type);
        if (!type) {
            console.warn(`Section with type '${config.type}' hasn't visual config`);
            return;
        }
        if (!data) {
            console.warn(`Section with type '${config.type}' hasn't data`);
            return;
        }
        if (!this.loader) { return; }
        const section = new ConfigWallSection(data);
        type.models?.forEach((mc) => {
            this.loader!.add(mc);
        });
        type.textures?.forEach((tc) => {
            this.loader!.add(tc);
        });
        this.loader.once("complete", () => {
            section.init(type, this.loader!);
        });
        this.loader.load();
        this.add(section);
        
        if (at === -1) {
            this.sections.push(section);
        } else {
            this.sections.splice(at, 0, section);
        }
        return section;
    }

    removeSection(section: ConfigWallSection) {
        const i = this.sections.indexOf(section);
        this.sections.splice(i, 1);
        this.remove(section);
    }

    static types: WallSectionConfig[] = [];
    static data: WallSectionData[] = [];

    static addType(section: WallSectionConfig){
        if (this.types.find((tc) => tc.type === section.type)) { return; }

        this.types.push(section);
    }

    static addTypes(sections: WallSectionConfig[]){
        sections.forEach((section) => {
            if (this.types.find((tc) => tc.type === section.type)) { return; }

            this.types.push(section);
        });
    }

    static addData(sections: WallSectionData[]){
        sections.forEach((data) => {
            if (this.data.find((d) => d.type === data.type)) { return; }

            this.data.push(data);
        });
    }
}

export default HouseWall;
