import { Column, House } from "../configurator/Types";

class SVGColumn {
    element: SVGRectElement;
    data?: Column;
    house?: House;

    x: number = 0;
    y: number = 0;

    active: boolean = true;

    constructor(){
        this.element = document.createElementNS("http://www.w3.org/2000/svg", "rect");

        this.element.setAttribute("fill", `black`);
    }

    update(data: Column, house: House, scale: number = 0.1){
        this.data = data;
        this.house = house;
        
        const width = house.column_size * scale;
        const height = house.column_size * scale;
        this.element.setAttribute("width", `${width}`);
        this.element.setAttribute("height", `${height}`);
        //this.element.setAttribute("transform", `translate(${-width * 0.5}, ${-height * 0.5})`);
        this.element.setAttribute("transform", `translate(${0}, ${-height})`);
    }

    setPosition(x: number, y: number) {
        this.x = x;
        this.y = y;

        this.element.setAttribute("x", `${x}`);
        this.element.setAttribute("y", `${y}`);
    }

    translate(x: number, y: number) {
        this.x += x;
        this.y += y;

        this.element.setAttribute("x", `${this.x}`);
        this.element.setAttribute("y", `${this.y}`);
    }

    setRotation(deg: number) {
        this.element.setAttribute("transform", `rotate(${deg}, ${this.x}, ${this.y})`);
    }
}

export default SVGColumn;
