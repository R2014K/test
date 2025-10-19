import EventEmitter from "eventemitter3";
import { Column, House, Wall } from "../configurator/Types";
import SVGColumn from "./SVGColumn";
import SVGWall from "./SVGWall";

class SVGMap extends EventEmitter {
    container: Element;
    house?: House;

    scale: number = 0.1;
    offset: { x: number, y: number } = { x: 50, y: 50 };

    columns: SVGColumn[] = [];
    walls: SVGWall[] = [];
    roof?: SVGElement;

    constructor(container: Element) {
        super();

        this.container = container;
    }

    setScale(scale: number) {
        this.scale = scale;

        if (this.house) {
            this.setHouse(this.house);
        }
    }

    setOffset(x: number, y: number) {
        this.offset.x = x;
        this.offset.y = y;

        if (this.house) {
            this.setHouse(this.house);
        }
    }

    setHouse(house: House) {
        this.house = house;

        this.updateRoof(house);
        this.updateColumns(house);
        this.updateWalls(house);
    }

    updateColumns(house: House){
        this.columns.forEach((column) => {
            column.active = false;
        });
        house.columns.forEach((cd) => {
            const column = this.columns.find((c) => c.data?.id === cd.id) || this.addColumn();
            column.update(cd, house, this.scale);
            column.active = true;

            const x = house.frontLength.slice(0, cd.coord.x).reduce(
                (len, wallLength) => len + wallLength,
                house.column_size * cd.coord.x
            ) * this.scale;

            const y = house.sideLength.slice(0, cd.coord.y).reduce(
                (len, wallLength) => len + wallLength,
                house.column_size * cd.coord.y
            ) * -this.scale;

            column.setPosition(x, y);
            column.translate(this.offset.x, this.offset.y);
        });

        for (let i = this.columns.length - 1; i >= 0; --i) {
            const column = this.columns[i];
            if (column.active) { continue; }

            this.removeColumn(column);
        }
    }

    updateWalls(house: House){
        this.walls.forEach((wall) => {
            wall.active = false;
        });
        house.walls.forEach((wd) => {
            const wall = this.walls.find((c) => c.data?.id === wd.id) || this.addWall();
            wall.update(wd, house, this.scale);
            wall.active = true;

            const dirX = wd.end.x - wd.start.x;
            const dirY = wd.end.y - wd.start.y;

            const posX = house.frontLength.slice(0, wd.start.x).reduce(
                (len, wallLength) => len + wallLength,
                house.column_size * (wd.start.x + 1)
            );

            const posY = house.sideLength.slice(0, wd.start.y).reduce(
                (len, wallLength) => len + wallLength,
                house.column_size * (wd.start.y + 1)
            );

            const x = posX * this.scale + this.offset.x;
            const y = posY * -this.scale + this.offset.y;

            wall.setPosition(x, y);

            if (dirX === 1) {
                wall.translate(0, house.column_size * 0.5 * this.scale);
                wall.setRotation(0);
            } else if (dirX === -1) {
                wall.translate(-house.column_size * this.scale, house.column_size * 0.5 * this.scale);
                wall.setRotation(-180);
            }
            if (dirY === 1) {
                wall.translate(-house.column_size * 0.5 * this.scale, 0);
                wall.setRotation(-90);
            } else if (dirY === -1) {
                wall.translate(-house.column_size * 0.5 * this.scale, house.column_size * this.scale);
                wall.setRotation(-270);
            }
        });

        for (let i = this.walls.length - 1; i >= 0; --i) {
            const wall = this.walls[i];
            if (wall.active) { continue; }

            this.removeWall(wall);
        }
    }

    updateRoof(house: House){
        if (!this.roof) {
            this.roof = document.createElementNS("http://www.w3.org/2000/svg", "rect");
            this.container.appendChild(this.roof);
        }

        const x = this.offset.x - 25;
        const y = this.offset.y - house.depth * this.scale - 25;
        const width = house.width * this.scale + 50;
        const height = house.depth * this.scale + 50;
        const fillColor = "transparent";
        const strokeColor = "#888888";
        const strokeWidth = 5;

        this.roof.setAttribute("x", `${x}`);
        this.roof.setAttribute("y", `${y}`);
        this.roof.setAttribute("width", `${width}`);
        this.roof.setAttribute("height", `${height}`);
        this.roof.setAttribute("stroke", `${strokeColor}`);
        this.roof.setAttribute("fill", `${fillColor}`);
        this.roof.setAttribute("stroke-width", `${strokeWidth}`);
    }

    addColumn(){
        const column = new SVGColumn();
        this.columns.push(column);
        this.container.appendChild(column.element);

        return column;
    }

    removeColumn(column: SVGColumn) {
        this.columns.splice(this.columns.indexOf(column), 1);
        this.container.removeChild(column.element);
    }

    addWall(){
        const wall = new SVGWall();
        this.walls.push(wall);
        this.container.appendChild(wall.element);

        return wall;
    }

    removeWall(wall: SVGWall) {
        this.walls.splice(this.walls.indexOf(wall), 1);
        this.container.removeChild(wall.element);
    }
}


export default SVGMap;
