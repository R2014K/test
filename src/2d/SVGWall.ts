import { Align, getWallLength, House, Wall, WallSection } from "../configurator/Types";
import SVGSection from "./SVGSection";

class SVGWall {
    element: SVGElement;
    sections: SVGSection[] = [];
    data?: Wall;
    house?: House;

    x: number = 0;
    y: number = 0;
    rotation: number = 0;

    active: boolean = true;

    constructor(){
        this.element = document.createElementNS("http://www.w3.org/2000/svg", "g");
    }

    update(data: Wall, house: House, scale: number = 0.1){
        this.data = data;
        this.house = house;

        const length = getWallLength(data, house);
        let x = data.sections_align === Align.LEFT ? 0 : length * scale;

        this.sections.forEach((section) => {
            section.active = false;
        });
        data.sections.forEach((sc, i) => {
            let section = this.sections[i];
            if (!section) {
                section = this.addSection(sc);
            } else if (section.data?.type !== sc.type) {
                this.removeSection(section);
                section = this.addSection(sc, i);
            }
            if (!section) { return; }

            section.active = true;

            section.update(sc, house, scale);
            if (data.sections_align === Align.LEFT) {
                section.setPosition(x, 0);
                x += sc.length * scale;
            } else { // Align.RIGHT
                section.setPosition(x - sc.length * scale, 0);
                x -= sc.length * scale;
            }
        });
        for (let i = this.sections.length - 1; i >= 0; --i){
            const section = this.sections[i];
            if (section.active) { continue; }
            this.removeSection(section);
        }
    }

    setPosition(x: number, y: number) {
        this.x = x;
        this.y = y;
        
        this.draw();
    }

    draw(){
        this.element.setAttribute("transform", `rotate(${this.rotation}, ${this.x}, ${this.y}) translate(${this.x}, ${this.y})`);
    }

    translate(x: number, y: number) {
        this.x += x;
        this.y += y;
        
        this.draw();
    }

    setRotation(deg: number) {
        this.rotation = deg;

        this.draw();
    }

    addSection(data: WallSection, at: number = -1){
        const section = new SVGSection();
        section.create(data.type);

        this.element.appendChild(section.element);
        if (at === -1) {
            this.sections.push(section);
        } else {
            this.sections.splice(at, 0, section);
        }

        return section;
    }

    removeSection(section: SVGSection){
        const i = this.sections.indexOf(section);
        this.sections.splice(i, 1);
        this.element.removeChild(section.element);
    }
}

export default SVGWall;
