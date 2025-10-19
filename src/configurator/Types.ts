/** Size description */
export type Size = {
    /** Min size */
    min: number,
    /** Max size */
    max: number
};

/** Frame description of section */
export type Frame = {
    /** Type name of frame */
    type: string,
    /** Size limits of frame */
    size: Size
};

/** 
 * Section data for wall
 * This data must be readed from config
 */
export type WallSectionData = {
    /** Type name of section */
    type: string,
    /** Name of section */
    name: string,
    /** Group name */
    group: string,
    /** Size limits of section */
    size: Size,
    /** List of frame in section */
    frame: Frame[],
    /** All posible customizations of wall section */
    customization: string[]
};

// PILLARS of house view from top:
//    back part of house
// + ----- + ----- + ----- +
// |       |       |       |
// |       |       |       |
// + ----- + ----- + ----- + right part of house
// |       |       |       |
// |       |       |       |
// + ----- + ----- + ----- +
//    front part of house
//
// where pillars coordinates:
//
// (0, 2) ===== (1, 2) ===== (2, 2) ===== (3, 2)
//   ||           ||           ||           ||
//   ||           ||           ||           ||
//   ||           ||           ||           ||
// (0, 1) ===== (1, 1) ===== (2, 1) ===== (3, 1)
//   ||           ||           ||           /|
//   ||           ||           ||           ||
//   |/           ||           ||           ||
// (0, 0) ====> (1, 0) ====> (2, 0) ====> (3, 0)

/** Simple coordinate */
export type Coordinate = {
    x: number,
    y: number
};

export enum Align {
    LEFT, RIGHT
};

/** Section of wall in house */
export type WallSection = {
    /** Type name of section to get data */
    type: string,
    /** Current length of section */
    length: number,
    /** List of active customizations */
    customization: string[]
};

/** Section customization */
export type WallCustomization = {
    // TODO
};

/** Wall configuration */
export type Wall = {
    id: number,
    /** Wall start position */
    start: Coordinate,
    /** Wall end position */
    end: Coordinate,

    // Disabled to use house walls length values
    /** Length of wall, use 0 for auto calculation */
    // length: number,

    // TODO: move fix length of wall to house side
    /** Is length fixes */
    // fixedLength: boolean,

    /** Align of sections */
    sections_align: Align,
    /** Sections in wall */
    sections: WallSection[],
    /** Inner and outer customization of wall */
    customization: WallCustomization[]
};

export type ColumnData = {
    type: string,
    name: string
}

export type Column = {
    id: number,
    coord: Coordinate,
    type: string
};

/** Calculated walls for house */
export type WallsCalculation = {
    /** Empty walls */
    walls: Wall[],
    /** Front walls count */
    frontCount: number,
    /** Front wall length */
    frontLength: number[],
    /** Side walls count */
    sideCount: number,
    /** Side wall length */
    sideLength: number[]
};

/** Limits for house */
export type HouseLimits = {
    /** Maximal width of wall in house */
    width: number,
    depth: number
};

export type RoofType = 'platdak' | 'kapschuur' | 'aanbouwOverkapping' | 'zadeldak';
export type PanelType = 'empty' | 'sturts' | 'wall' | '2windows' | 'headstock' | '1window' | 'wall_2' | '1window_2';
export type MaterialType = 'dakpanplaat zwart' | 'dakpanplaat rood' | 'leien dak' | 'geglazuurde dakpannen zwart' | 'geglazuurde dakpannen rood' | 'isolated plates' | 'tiles' | 'red tiles'

export type RoofPanel = {
    type: PanelType,
    rotation: number,
    customization: string[]
}

// TODO: add docs

export type Roof = {
    type: RoofType, // root type, one of list
    name: 'roof name',
    overhang: {
        left: number,
        front: number,
        right: number,
        back: number
    },
    //walls: PanelType[],
    walls: RoofPanel[],
    lowerlength: { // продовження даху (kapcshur)
        front: number,
        back: number,
    },
    customization: string[],
    angle: number, // central angle for triangle type
    inner_distance: number,
    // frontSidePanel: PanelType;
    // backSidePanel: PanelType;
    material: MaterialType,
}

export type Gutter = {
    enabled?: boolean,
    oversize: {
        left: number,
        right: number,
        top: number,
        bottom: number
    },
    brackets: {
        start: number,
        step: number
    },
    holders: {
        start: number,
        step: number,
        fromTop?: boolean
    },
    material?: string
};

/** House configuration */
export type House = {
    /** Limits to use in calculations */
    size_limits: HouseLimits,
    /** (FRONT) Width of house */
    width: number,
    /** (HEIGHT) Height of house - from floor to ceil */
    height: number,
    /** (SIZE) Depth of house */
    depth: number,
    /** Column size to use in house */
    column_size: number,
    /** Front walls count */
    frontCount: number,
    /** Front walls length */
    frontLength: number[],
    /** Side walls count */
    sideCount: number,
    /** Side walls length */
    sideLength: number[],
    fixLength?: {
        left?: number,
        right?: number,
        front?: number,
        back?: number
    }
    /** Walls of house */
    walls: Wall[],
    columns: Column[],
    /** Roof of the house */
    roof: Roof,
    /** */
    gutters: Gutter[],
};

/**
 * Checks if object by coordinates is vertical
 *
 * @param {Coordinate} start - start coordiante
 * @param {Coordinate} end - end coordiante
 *
 * @returns {boolean} - is vertical
 */
export function isVertical(start: Coordinate, end: Coordinate): boolean {
    return start.x === end.x;
}

/**
 * Checks if object by coordiantes is horizontal
 *
 * @param {Coordinate} start - start coordiante
 * @param {Coordinate} end - end coordiante
 *
 * @returns {boolean} - is horizontal
 */
export function isHorizontal(start: Coordinate, end: Coordinate): boolean {
    return start.y === end.y;
}

/**
 * Get wall length in house
 *
 * @param {Wall} wall - wall to use
 * @param {House} house - house to use
 *
 * @returns {number} - length of wall
 */
export function getWallLength(wall: Wall, house: House): number {
    if (isVertical(wall.start, wall.end)) {
        const i = Math.min(wall.start.y, wall.end.y);
        return house.sideLength[i];
    } else {
        const i = Math.min(wall.start.x, wall.end.x);
        return house.frontLength[i];
    }
}
