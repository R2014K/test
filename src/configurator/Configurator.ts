import EventEmitter from "eventemitter3";
import {
    Align,
    Column,
    ColumnData,
    Coordinate,
    getWallLength,
    House,
    HouseLimits,
    isVertical,
    MaterialType,
    PanelType,
    Roof,
    RoofType,
    Wall,
    WallsCalculation,
    WallSection,
    WallSectionData,
} from "./Types";
import { EMPTY_HOUSE_CONFIG } from "./Defaults";

/** House configurator */
class Configurator extends EventEmitter {
    // ID to use in walls
    static lastId: number = 1;
    /** Current house configuration */
    house: House;
    /** Wall sections data */
    sections: WallSectionData[] = [];
    sectionsInited: boolean = false;

    columns: ColumnData[] = [];
    columnsInited: boolean = false;

    /**
    * Parameters of configurator options
    */
    parameters = {
        /** Generate inner walls when recalculates house walls */
        generateInnerWalls: false,
        /** Type name of empty section to use as default */
        emptySectionType: "empty",
        /** Type name of separator section to use as default */
        wallSeparatorType: "beam",
        /** Type names of separator sections that can be used */
        wallSeparatorTypes: ["beam", "concrete_beam"],

        columnType: "wood"
    };


    changeRoofAngle(angle: number) {
        this.house.roof.angle = angle;

        this.recalculate();
    }

    /**
     * Creates new house configurator.
     *
     * @param {House} [house=EMPTY_HOUSE_CONFIG] - start house configuration
     */
    constructor(house?: House) {
        super();

        this.house = house ?? EMPTY_HOUSE_CONFIG;
        this.recalculate();
    }

    /**
     * Set section data for wall configurator.
     * Trying to fill all walls with empty section.
     *
     * @param {WallSectionData[]} data - wall segments data
     */
    setWallSectionsData(data: WallSectionData[]) {
        this.sections = data;
        this.sectionsInited = true;

        this.recalculate();
        this.onUpdate();
    }

    setColumnsData(data: ColumnData[]) {
        this.columns = data;
        this.columnsInited = true;

        this.recalculate();
        this.onUpdate();
    }

    /**
     * Change current house configuration to provided one.
     *
     * @param {House} house - new house configuration
     */
    setHouse(house: House) {
        this.house = house;
    }

    /**
     * Change current limits of house part sizes.
     * Recalculates current house configuration.
     *
     * @param [HouseLimits] limits - new limits
     */
    changeLimits(limits: HouseLimits) {
        this.house.size_limits = limits;

        this.recalculate();
    }

    changeRoofInner(distance: number) {
        this.house.roof.inner_distance = distance;

        this.recalculate();
    }

    // TODO: add docs and check for bad or missed values
    // override only passed values
    changeOverHang(left: number = 100, right: number = 100, front: number = 100, back: number = 100) {
        this.house.roof.overhang.left = left;
        this.house.roof.overhang.right = right;
        this.house.roof.overhang.front = front;
        this.house.roof.overhang.back = back;

        this.recalculate();
    }

    changePanel(

        index: number,
        panel: PanelType,
        rotation: number,
        customization: string[],
            ) {
        if(index >= this.house.roof.walls.length || index < 0){
            return
        }
        this.house.roof.walls[index] = {type: panel, rotation: rotation, customization: customization};

    }

    changeRoofCustomization(customization: string[]) {
        this.house.roof.customization = customization;
    }

    changeRoofType(
        type: RoofType = 'zadeldak' || 'platdak'
    ) {
        this.house.roof.type = type;
        // this.recalculate();
        //this.onUpdate();
    }

    changeRoofMaterial(
        material: MaterialType
    ) {
        this.house.roof.material = material;
        //this.recalculate();
    }

    /**
     * Change size of column.
     * Recalculates current house configuration.
     *
     * @param {number} size - new width of column
     */
    changeColumnSize(size: number) {
        this.house.column_size = size;

        this.recalculate();
    }

    /**
     * Change sizes of house.
     * Recalculates current house configuration.
     *
     * @param {Object} size - new sizes of house
     * @param [number] size.width - new width of house (front width)
     * @param [number] size.height - new height of house
     * @param [number] size.depth - new depth of house (side width)
     */
    changeSize(size: { width?: number; height?: number; depth?: number; back?: number; front?: number; left?: number; right?: number }) {
        const { width, height, depth, back, front, left, right } = size;
        this.house.width = Math.max(500, width ?? this.house.width);
        this.house.height = Math.max(500, height ?? this.house.height);
        this.house.depth = Math.max(500, depth ?? this.house.depth);
        // TODO: move to another method
        this.house.roof.overhang.back = Math.max(350, back ?? this.house.roof.overhang.back);
        this.house.roof.overhang.front = Math.max(350, front ?? this.house.roof.overhang.front);
        this.house.roof.overhang.left = Math.max(350, left ?? this.house.roof.overhang.left);
        this.house.roof.overhang.right = Math.max(350, right ?? this.house.roof.overhang.right);

        this.recalculate();
    }

    setFixedLength(data?: { left?: number, right?: number, front?: number, back?: number}){
        if (data) {
            this.house.fixLength = {
                left: data.left ? Math.max(0, data.left) : undefined,
                right: data.right ? Math.max(0, data.right) : undefined,
                front: data.front ? Math.max(0, data.front) : undefined,
                back: data.back ? Math.max(0, data.back) : undefined,
            };
        } else {
            this.house.fixLength = undefined;
        }

        this.recalculate();
    }

    /**
     * Add wall to the current house configuration.
     * Reminds you that wall has direction from start to end values.
     *
     * @param {Coordinate} start - begin of wall
     * @param {Coordinate} end - end of wall
     *
     * @returns - is wall added successfully
     */
    addWall(start: Coordinate, end: Coordinate): boolean {
        /** Check if wall exists */
        const exist = this.getWallByCoords(start, end);
        if (exist) {
        if (exist.start.x === start.x && exist.start.y === start.y) {
                // Same direction
            } else {
                // Different direction
            }
            return false;
        }
        /** Check if coordinates are valid */
        const isValid = Math.abs(start.x - end.x + start.y - end.y) === 1;
        if (!isValid) {
            console.warn(
                `Can't create wall with coords [${start.x};${start.y}] => [${end.x};${end.y}]`
            );
            return false;
        }
        const wall = this.createWall(start, end);
        this.updateWall(start, end, [wall], isValid, false);
        //this.onUpdate();
        return true;
    }

    /**
     * Get section data based on its type
     *
     * @param {string} type - type name of section
     *
     * @returns {(WallSectionData|undefined)} - section data if found
     */
    getSectionData(type: string): WallSectionData | undefined {
        return this.sections.find((data: WallSectionData) => data.type === type);
    }

    getColumnData(type: string): ColumnData | undefined {
        return this.columns.find((data: ColumnData) => data.type === type);
    }

    /**
     * Checks if you can add section to the wall.
     *
     * @param {number} wallId - wall id to check
     * @param {string} sectionType - section type to check
     * @param [number[]] skip - section indexes to not include in check
     *
     * @returns {boolean} - is it possible to add section to this wall
     */
    canAddSectionToWall(wallId: number, sectionType: string, skip?: number[]) {
        const sectionData = this.getSectionData(sectionType);
        if (!sectionData) {
            console.error(`Section data with type name ${sectionType} not found`);
            return false;
        }
        /** HARDCODE to remove */
        const separatorData = this.getSectionData(
            this.parameters.wallSeparatorType
        );
        if (!separatorData) {
            console.error(
                `Separator type '${this.parameters.wallSeparatorType}' section data not found. Check sections data`
            );
            return false;
        }

        const wall = this.getWallById(wallId);
        if (!wall) {
            console.error(`Wall with id '${wallId}' not found`);
            return false;
        }

        const lastWallSection = wall.sections[wall.sections.length - 1];
        const lastWallSectionData = lastWallSection
            ? this.getSectionData(lastWallSection.type)
            : undefined;
        const needSeparator = lastWallSectionData
            ? sectionData.group !== "" &&
              sectionData.group !== lastWallSectionData.group
            : false;

        const usedSpace = this.getUsedSpace(wall);
        const minUsedSpace = wall.sections.reduce(
            (value: number, section: WallSection, index) => {
                const sd = this.getSectionData(section.type);
                if (!sd) {
                    return 0;
                }
                if (skip && skip.includes(index)) {
                    return 0;
                }
                return value + sd.size.min;
            },
            needSeparator ? separatorData.size.min : 0
        );

        //const freeSpace = wall.length - usedSpace;
        const freeSpace = getWallLength(wall, this.house) - minUsedSpace;

        return freeSpace >= sectionData.size.min;
    }

    /**
     * Add section to the wall.
     *
     * @param {number} wallId - wall id to add into
     * @param {string} sectionType - section type to add
     * @param {string[]} [customization=[]] - customization of section
     * @param {string} [separator] - separator type to use as default
     *
     * @returns {boolean} - success of operation
     */
    addSectionToWall(wallId: number, sectionType: string, customization: string[] = [], separator?: string){
        const separatorType = separator ?? this.parameters.wallSeparatorType;

        const sectionData = this.getSectionData(sectionType);
        if (!sectionData) {
            console.error(`Section data with type name ${sectionType} not found`);
            return false;
        }

        const separatorData = this.getSectionData(
            separatorType
            //this.parameters.wallSeparatorType
        );
        if (!separatorData) {
            console.error(
                `Separator type '${separatorType}' section data not found. Check sections data`
                //`Separator type '${this.parameters.wallSeparatorType}' section data not found. Check sections data`
            );
            return false;
        }

        const wall = this.getWallById(wallId);
        if (!wall) {
            console.error(`Wall with id '${wallId}' not found`);
            return false;
        }

        let lastWallSection: WallSection | undefined =
        wall.sections[wall.sections.length - 1];
        let lastWallSectionData = lastWallSection
            ? this.getSectionData(lastWallSection.type)
            : undefined;

        if (lastWallSection && lastWallSectionData) {
            if (lastWallSectionData.size.min === 0) {
                wall.sections.pop();
                if (sectionData.size.min === 0) {
                    lastWallSection = undefined;
                    lastWallSectionData = undefined;
                }
            } else {
                lastWallSection = undefined;
                lastWallSectionData = undefined;
            }
        }

        let prevWallSection: WallSection | undefined =
            wall.sections[wall.sections.length - 1];
        let prevWallSectionData = prevWallSection
            ? this.getSectionData(prevWallSection.type)
            : undefined;

        let usedSeparator;
        if (prevWallSection && prevWallSectionData) {
            if (this.parameters.wallSeparatorTypes.includes(prevWallSection.type)) {
                usedSeparator = prevWallSection.type;
            //if (prevWallSection.type === this.parameters.wallSeparatorType) {
                wall.sections.pop();
                prevWallSection = wall.sections[wall.sections.length - 1];
                prevWallSectionData = prevWallSection
                    ? this.getSectionData(prevWallSection.type)
                    : undefined;
            }
        }

        if (prevWallSection && prevWallSectionData && (sectionData.group === "" || sectionData.group !== prevWallSectionData.group)) {
            const wallLength = getWallLength(wall, this.house);
            const sectionsLength = this.getUsedSpace(wall);
            if (wallLength - sectionsLength > separatorData.size.min) {
                wall.sections.push({
                    //type: this.parameters.wallSeparatorType,
                    //type: separatorType,
                    type: usedSeparator ?? separatorType,
                    length: separatorData.size.min,
                    customization: []
                });
            }
        }

        const section: WallSection = {
            type: sectionType,
            length: sectionData.size.min,
            customization: customization
        };
        wall.sections.push(section);

        this.alignWallSections(wall);

        const wallLength = getWallLength(wall, this.house);
        const sectionsLength = this.getUsedSpace(wall);
        const leftover = wallLength - sectionsLength;
        if (leftover > separatorData.size.min) {
            if (lastWallSection && lastWallSectionData) {
                let needSeparator = false;
                if (sectionData.group === "" || lastWallSectionData.group === "" || sectionData.group !== lastWallSectionData.group) {
                    wall.sections.push({
                        //type: this.parameters.wallSeparatorType,
                        //type: separatorType,
                        type: usedSeparator ?? separatorType,
                        length: separatorData.size.min,
                        customization: []
                    });
                    needSeparator = true;
                }
                wall.sections.push({
                    type: lastWallSection.type,
                    length: leftover - (needSeparator ? separatorData.size.min : 0),
                    customization: lastWallSection.customization
                });
            }
        }

        return true;
    }

    /**
     * Set customization to section in wall
     *
     * @param {number} wallId - Wall id of the house
     * @param {number} sectionIndex - Index of section in wall
     * @param {string[]} [customization=[]] - Customization of section in wall
     */
    setCustomizationToWallSection(wallId: number, sectionIndex: number, customization: string[] = []){
        const wall = this.getWallById(wallId);
        if (!wall) {
            return;
        }

        const section = wall.sections[sectionIndex];
        if (!section) {
            return;
        }

        const sectionData = this.getSectionData(section.type);
        if (!sectionData) { 
            return;
        }

        section.customization = customization.filter((name: string) => {
            return sectionData.customization.indexOf(name) !== -1;
        });
    }

    setWallAlign(wallId: number, align: Align) {
        const wall = this.getWallById(wallId);
        if (!wall) {
            return;
        }

        wall.sections_align = align;
    }

    /**
     * Calculate minimal length on wall
     *
     * @param {Wall} wall - wall to calculate minimal length
     *
     * @returns {number} - minimal length of wall
     */
    getMinUsedSpace(wall: Wall) {
        const minUsedSpace = wall.sections.reduce(
            (value: number, section: WallSection) => {
                const sd = this.getSectionData(section.type);
                if (!sd) { return 0; }
                return value + sd.size.min;
            }, 0
        );
        return minUsedSpace;
    }

    alignWallSections(wall: Wall) {
        let minLength = this.getMinUsedSpace(wall);
        let length = getWallLength(wall, this.house);
        let leftover = length - minLength;
        if (leftover < 0) {
            this.removeSectionFromWall(wall.id, wall.sections.length - 1);
            return;
        }
        let count = wall.sections.reduce((value: number, section: WallSection) => {
            //if (section.type === this.parameters.wallSeparatorType) {
            if (this.parameters.wallSeparatorTypes.includes(section.type)) {
                return value;
            }
            return value + 1;
        }, 0);
        if (count === 0) {
            return;
        }

        //let sections = wall.sections.filter((section: WallSection) => section.type !== this.parameters.wallSeparatorType);
        let sections = wall.sections.filter((section: WallSection) => !this.parameters.wallSeparatorTypes.includes(section.type));

        let i = 0;
        let leftspace = leftover;
        let used = 0;
        while (sections.length > 0 && i < sections.length) {
            let partLength = leftspace / sections.length;
            const section = sections[i];
            const data = this.getSectionData(section.type);
            if (!data) {
                used = 0;
                sections.splice(i, 1);
                i = 0; continue;
            }
            section.length = data.size.min + partLength;
            if (section.length > data.size.max) {
                const d = (data.size.max - data.size.min);
                section.length = data.size.max;
                leftspace -= d;
                used = 0;
                sections.splice(i, 1);
                i = 0; continue;
            }
            used += partLength;
            i++;
        }
    }

    /**
     * Removes section from wall.
     * If section has beam after, 2 sections removes (if there are next section after this, then beam will be after this one).
     *
     * @param {number} wallId - wall id to remove from
     * @param {number} sectionIndex - index of section inside of wall
     * @param {string} [beam] - beam type to use as default
     */
    removeSectionFromWall(wallId: number, sectionIndex: number, beam?: string) {
        const separatorType = beam ?? this.parameters.wallSeparatorType;
        const wall = this.getWallById(wallId);
        if (!wall) {
            console.error(`Wall with id ${wallId} not found`);
            return;
        }

        const wallSection = wall.sections[sectionIndex];
        if (!wallSection) {
            console.error(`Section in wall not found`);
            return;
        }

        const sectionData = this.getSectionData(wallSection.type);
        if (!sectionData) {
            console.error(`Section data with type '${wallSection.type}' not found`);
            return;
        }

        const sectionBefore = wall.sections[sectionIndex - 1];
        const separatorBefore =
            sectionBefore && this.parameters.wallSeparatorTypes.includes(sectionBefore.type);
            //sectionBefore && sectionBefore.type === this.parameters.wallSeparatorType;
        const separatorBeforeType = separatorBefore ? sectionBefore.type : undefined;
        const prevSection = separatorBefore
            ? wall.sections[sectionIndex - 2]
            : sectionBefore;
        const prevSectionData = prevSection
            ? this.getSectionData(prevSection.type)
            : undefined;
        const sectionAfter = wall.sections[sectionIndex + 1];
        const separatorAfter =
            sectionAfter && this.parameters.wallSeparatorTypes.includes(sectionAfter.type);
            //sectionAfter && sectionAfter.type === this.parameters.wallSeparatorType;
        const separatorAfterType = separatorAfter ? sectionAfter.type : undefined;
        const nextSection = separatorAfter
            ? wall.sections[sectionIndex + 2]
            : sectionAfter;
        const nextSectionData = nextSection
            ? this.getSectionData(nextSection.type)
            : undefined;

        let separator: WallSection | undefined;
        if (prevSectionData && nextSectionData) {
            if (prevSectionData.group === "" || nextSectionData.group === "" || prevSectionData.group !== nextSectionData.group) {
                //const separatorData = this.getSectionData(this.parameters.wallSeparatorType);
                const usedSeparatorType = separatorBefore && sectionBefore.type || separatorAfter && sectionAfter.type || separatorType;
                const separatorData = this.getSectionData(usedSeparatorType);
                if (!separatorData) { return; }
                separator = {
                    //type: this.parameters.wallSeparatorType,
                    type: usedSeparatorType,
                    length: separatorData.size.min,
                    customization: []
                };
            }
        }

        const isLast = sectionIndex === (wall.sections.length - 1);
        if (separatorAfter) {
            if (isLast && separatorBefore) {
                separator ? wall.sections.splice(sectionIndex - 1, 3, separator) : wall.sections.splice(sectionIndex - 1, 3);
            } else {
                separator ? wall.sections.splice(sectionIndex, 2, separator) : wall.sections.splice(sectionIndex, 2);
            }
        } else {
            if (isLast && separatorBefore) {
                separator ? wall.sections.splice(sectionIndex - 1, 2, separator) : wall.sections.splice(sectionIndex - 1, 2);
            } else {
                separator ? wall.sections.splice(sectionIndex, 1, separator) : wall.sections.splice(sectionIndex, 1);
            }
        }

        this.alignWallSections(wall);
        const wallLength = getWallLength(wall, this.house);
        const sectionsLength = this.getUsedSpace(wall);
        if (sectionsLength < wallLength) {
            this.addSectionToWall(wall.id, this.parameters.emptySectionType);
        }
    }

    /**
     * Remove all sections from wall
     *
     * @param {number} wallId - Id of wall
     */
    removeSectionsFromWall(wallId: number){
        const wall = this.getWallById(wallId);
        if (!wall) {
            console.error(`Wall with id ${wallId} not found`);
            return;
        }

        wall.sections = [];
    }

    setColumnType(id: number, type: string){
        const column = this.getColumnById(id);
        if (!column) {
            console.error(`Column with id '${id}' not found`);
            return;
        }

        const typeData = this.getColumnData(type);
        if (!typeData) {
            console.error(`Column type '${type}' not found`);
            return;
        }

        // TODO: select one option
        //column.type = type;
        column.type = typeData.type;
    }

    /**
     * Remove wall from current house config
     *
     * @param {number} id - id of wall to remove from config
     * @param {boolean} [emit=true] - is need to emit 'update' event
     *
     * @returns {boolean} - is wall removed successfully
     */
    removeWall(id: number, emit = true): boolean {
        const wallIndex = this.house.walls.findIndex((wall) => wall.id === id);
        if (wallIndex === -1) {
            return true;
        }
        const wall = this.house.walls[wallIndex];
        
        this.house.walls.splice(wallIndex, 1);
        if (emit) { this.onUpdate(); }

        return true;
    }

    removeColumn(id: number, emit = true): boolean {
        const columnIndex = this.house.columns.findIndex((column) => column.id === id);
        if (columnIndex === -1) {
            return true;
        }
        const column = this.house.columns[columnIndex];

        this.house.columns.splice(columnIndex, 1);
        if (emit) { this.onUpdate(); }

        return true;
    }

    /**
     * Make recalculation for current house configuration
     */
    recalculate() {
        if (!this.sectionsInited) {
            return;
        }
        const walls = this.generateWalls();
        this.house.frontLength = walls.frontLength;
        this.house.sideLength = walls.sideLength;
        this.updateWalls(walls);
        const columns = this.generateColumns(walls.frontCount, walls.sideCount);
        this.updateColumns({ frontCount: walls.frontCount, sideCount: walls.sideCount, columns});

        this.house.frontCount = walls.frontCount;
        this.house.sideCount = walls.sideCount;
        //if(this.house.roof.walls.length < walls.frontCount + 1){
        for (let i = this.house.roof.walls.length; i < this.house.frontCount + 1; i++) {
            this.house.roof.walls.push({type: 'empty', rotation: 0, customization: []});
        }

        this.house.roof.walls.length = walls.frontCount + 1;

        // console.log("Recalculated house:", this.house);

        //this.onUpdate();
    }

    /**
     * Emit update event with current house configuration
     *
     * @fires Configurator#update
     */
    onUpdate() {
        if (!this.columnsInited || !this.sectionsInited) { return; }
        /**
         * Update event from configurator
         *
         * @event Configurator#update
         * @type {House} - Current house configuration
         */
        this.emit("update", this.house);
    }

    /**
     * Update all walls in house configuration based on calculated information
     *
     * @param {WallsCalculation} calculation - calculation of wall based on house sizes and limits
     */
    updateWalls(calculation: WallsCalculation) {
        const frontCount = Math.max(this.house.frontCount, calculation.frontCount);
        const sideCount = Math.max(this.house.sideCount, calculation.sideCount);
        const removeValid =
            frontCount !== this.house.frontCount ||
            sideCount !== this.house.sideCount;

        for (let x = 0; x < frontCount + 1; ++x) {
            for (let y = 0; y < sideCount + 1; ++y) {
                const isValid = x <= calculation.frontCount &&
                                y <= calculation.sideCount;
                this.updateWall(
                    { x, y },
                    { x: x + 1, y },
                    calculation.walls,
                    isValid && (x + 1) <= calculation.frontCount,
                    removeValid
                );
                this.updateWall(
                    { x, y },
                    { x, y: y + 1 },
                    calculation.walls,
                    isValid && (y + 1) <= calculation.sideCount,
                    removeValid
                );
            }
        }
    }

    updateColumns(calculation: { frontCount: number, sideCount: number, columns: Column[] }) {
        const frontCount = Math.max(this.house.frontCount, calculation.frontCount);
        const sideCount = Math.max(this.house.sideCount, calculation.sideCount);
        const removeValid =
            frontCount !== this.house.frontCount ||
            sideCount !== this.house.sideCount;

        for (let x = 0; x < frontCount + 1; ++x) {
            for (let y = 0; y < sideCount + 1; ++y) {
                const coord = { x, y };
                const isValid = coord.x <= calculation.frontCount &&
                                coord.y <= calculation.sideCount;
                this.updateColumn(
                    coord,
                    calculation.columns,
                    isValid,
                    removeValid
                );
            }
        }
    }

    /**
     * Update wall in house configuration
     *
     * @param {Coordinate} start - start coordinate of wall to update
     * @param {Coordinate} end - end coordinate of wall to update
     * @param {Wall[]} source - walls that contains update information
     * @param {boolean} [removeValid=true] - remove wall if not found in 'source' by coordinates
     */
    updateWall(start: Coordinate, end: Coordinate, source: Wall[], isValid: boolean, removeValid = true){
        let wall = this.getWallByCoords(start, end);
        const generated = this.getWallByCoords(start, end, source);
        if (!generated) { 
            if (wall) { 
                // Check for validation
                if ( removeValid || !isValid) { this.removeWall(wall.id, false); }
            }
            // No need, just exis
            // console.error(`Calculated wall with coordinates (${start.x},${start.y})=>(${end.x},${end.y}) not found`, source); 
            return;
        }
        if (!wall) {
            this.house.walls.push(generated); 
            wall = generated;
        }
        const length = getWallLength(wall, this.house);

        let usedSpace = this.getUsedSpace(wall);
        if (wall.sections.length === 0) {
            this.addSectionToWall(wall.id, this.parameters.emptySectionType);
            //this.fillLeftoverWith(wall, this.parameters.emptySectionType);
            return;
        }
        this.alignWallSections(wall);
    }

    updateColumn(coord: Coordinate, source: Column[], isValid: boolean, removeValid = true){
        const column = this.getColumnByCoord(coord);
        const generated = this.getColumnByCoord(coord, source);
        if (!generated) {
            if (column) {
                // Check for validation
                if (removeValid || !isValid) { this.removeColumn(column.id, false); }
            }
            return;
        }
        if (!column) {
            this.house.columns.push(generated);
        }
    }

  /**
   * Calculate used space by sections in wall
   *
   * @param {Wall} wall - wall to calculate
   * @param {string} [withoutSectionType] - section type not to count in used space
   *
   * @returns {number} - used length in wall
   */
  getUsedSpace(wall: Wall, withoutSectionType?: string): number {
    return wall.sections.reduce(
      (value: number, section: WallSection) =>
        value + (section.type === withoutSectionType ? 0 : section.length),
      0
    );
  }

  /**
   * Reduces last section in wall if possible
   *
   * @param {Wall} wall - wall that needs to be reduced
   * @param {number} overmuch - length to reduce for
   *
   * @returns - is operation success
   */
  reduceLastSection(wall: Wall, overmuch: number): boolean {
    const lastSection = wall.sections[wall.sections.length - 1];
    if (!lastSection) {
      // It can be on new walls
      // console.error(`No last section in wall`);
      console.warn(`No last section in wall`);
      return false;
    }
    const lastSectionData = this.getSectionData(lastSection.type);
    if (!lastSectionData) {
      console.error(`Section type '${lastSection.type}' not found`);
      return false;
    }

    const valid = lastSection.length - overmuch >= lastSectionData.size.min;
    if (valid) {
      lastSection.length -= overmuch;
      if (lastSection.length === 0) {
        this.removeSectionFromWall;
      }
      return true;
    }
    return false;
  }

  /**
   * Extends last section in wall if possible
   *
   * @param {Wall} wall - wall that need tp be extended
   * @param {number} leftover - length to extend for
   *
   * @returns - is operation success
   */
  extendLastSection(wall: Wall, leftover: number): boolean {
    const lastSection = wall.sections[wall.sections.length - 1];
    if (!lastSection) {
      // It can be on new walls
      // console.error(`No last section in wall`);
      console.warn(`No last section in wall`);
      return false;
    }
    const lastSectionData = this.getSectionData(lastSection.type);
    if (!lastSectionData) {
      console.error(`Section type '${lastSection.type}' not found`);
      return false;
    }

    const valid = lastSection.length + leftover <= lastSectionData.size.max;
    if (valid) {
      lastSection.length += leftover;
      return true;
    }
    return false;
  }

  /**
   * Fill leftover in wall with provided section type
   *
   * @param {Wall} wall - wall to fill
   * @param {string} sectionType - section type to use
   *
   * @returns - is operation success
   */
  fillLeftoverWith(wall: Wall, sectionType: string): boolean {
    const sectionData = this.getSectionData(sectionType);
    if (!sectionData) {
      console.error(`Section data with type '${sectionType}' not found`);
      return false;
    }
    return this.addSectionToWall(wall.id, sectionType);
  }

    /**
     * Find wall by its id
     *
     * @param {number} id - id of wall to find
     * @param {Wall[]} [walls=this.config.walls] - walls array to search at (if not provided, this.house.walls used)
     *
     * @returns {(Wall | undefined)} - requested wall if found
     */
    getWallById(id: number, walls?: Wall[]): Wall | undefined {
        return (walls ?? this.house.walls).find((wall: Wall) => {
            return wall.id === id;
        });
    }
    getColumnById(id: number, columns?: Column[]): Column | undefined {
        return (columns ?? this.house.columns).find((column: Column) => {
            return column.id === id;
        });
    }

    getWallsAroundCoord(coord: Coordinate): Wall[] {
        const walls = [];

        const left = { x: coord.x - 1, y: coord.y };
        const right = { x: coord.x + 1, y: coord.y };
        const up = { x: coord.x, y: coord.y + 1 };
        const down = { x: coord.x, y: coord.y - 1 };

        let wall = this.getWallByCoords(coord, left);
        if (wall) { walls.push(wall); }
        wall = this.getWallByCoords(coord, right);
        if (wall) { walls.push(wall); }
        wall = this.getWallByCoords(coord, up);
        if (wall) { walls.push(wall); }
        wall = this.getWallByCoords(coord, down);
        if (wall) { walls.push(wall); }

        return walls;
    }

    /**
     * Find wall by coordinates
     *
     * @param {Coordinate} start - start wall coordinate
     * @param {Coordinate} end - end wall coordinate
     * @param {Wall[]} [walls=this.config.walls] - walls array to search at (if not provided, this.house.walls used)
     *
     * @returns {(Wall | undefined)} - requested wall if found
     */
    getWallByCoords(
        start: Coordinate,
        end: Coordinate,
        walls?: Wall[]
    ): Wall | undefined {
        return (walls ?? this.house.walls).find((wall: Wall) => {
            return (
                (wall.start.x === start.x &&
                wall.start.y === start.y &&
                wall.end.x === end.x &&
                wall.end.y === end.y) ||
                (wall.start.x === end.x &&
                wall.start.y === end.y &&
                wall.end.x === start.x &&
                wall.end.y === start.y)
            );
        });
    }
    getColumnByCoord(coord: Coordinate, columns?: Column[]): Column | undefined {
        return (columns ?? this.house.columns).find((column: Column) => {
            return column.coord.x === coord.x && column.coord.y === coord.y
        });
    }

    /**
     * Generates all wall data for current house by its sizes
     *
     * @returns {WallsCalculation} - New empty walls for current house with side counts and length
     */
    generateWalls(): WallsCalculation {
        const frontLength = [];
        let left = this.house.fixLength?.left ?? 0;
        let right = this.house.fixLength?.right ?? 0;
        let width = this.house.width - 2 * this.house.column_size;
        if (left) {
            if (left > width) {
                left = width;
                width = 0;
            } else {
                width -= left;
            }
            if (width > this.house.column_size) {
                width -= this.house.column_size;
            }
        }
        if (right) {
            if (right > width) {
                right = width;
                width = 0;
            } else {
                width -= right;
            }
            if (width > this.house.column_size) {
                width -= this.house.column_size;
            }
        }
        let frontCount = 1;
        let fl = width;
        //const frontSize = this.house.width - 2 * this.house.column_size;
        while (fl > this.house.size_limits.width) {
            frontCount++;
            fl = width - (frontCount - 1) * this.house.column_size;
            fl /= frontCount;
        }

        if (left) {
            frontLength.push(left);
        }
        if (fl > 0) {
            for (let i = 0; i < frontCount; ++i) {
                frontLength.push(fl);
            }
        }
        if (right) {
            frontLength.push(right);
        }
        frontCount = frontLength.length;

        const sideLength = [];
        let side = this.house.depth - 2 * this.house.column_size;
        let front = this.house.fixLength?.front ?? 0;
        let back = this.house.fixLength?.back ?? 0;
        if (front) {
            if (front > side) {
                front = side;
                side = 0;
            } else {
                side -= front;
            }
            if (side > this.house.column_size) {
                side -= this.house.column_size;
            }
        }
        if (back) {
            if (back > side) {
                back = side;
                side = 0
            } else {
                side -= back;
            }
            if (side > this.house.column_size) {
                side -= this.house.column_size;
            }
        }
        let sideCount = 1;
        let sl = side;
        while (sl > this.house.size_limits.depth) {
              sideCount++;
              sl = side - (sideCount - 1) * this.house.column_size;
              sl /= sideCount;
        }
        if (front) {
            sideLength.push(front);
        }
        if (sl > 0) {
            for (let i = 0; i < sideCount; ++i) {
                sideLength.push(sl);
            }
        }
        if (back) {
            sideLength.push(back);
        }
        sideCount = sideLength.length;

        const walls: Wall[] = [];
        // Front
        for (let x = 0; x < frontCount; ++x) {
            const start = { x, y: 0 };
            const end = { x: x + 1, y: 0 };
            const wall = this.createWall(start, end);

            walls.push(wall);
        }
        // Right side
        for (let y = 0; y < sideCount; ++y) {
            const start = { x: frontCount, y };
            const end = { x: frontCount, y: y + 1 };
            const wall = this.createWall(start, end);
            // wall.length = sideLength;
            walls.push(wall);
        }
        // Left side
        for (let y = 0; y < sideCount; ++y) {
            const start = { x: 0, y: sideCount - y };
            const end = { x: 0, y: sideCount - y - 1 };
            const wall = this.createWall(start, end);
            // wall.length = sideLength;
            walls.push(wall);
        }
        // Back
        for (let x = 0; x < frontCount; ++x) {
            const start = { x: frontCount - x, y: sideCount };
            const end = { x: frontCount - x - 1, y: sideCount };
            const wall = this.createWall(start, end);
            // wall.length = frontLength;
            walls.push(wall);
        }
        // Inner horizontal (front parallel)
        for (let y = 1; y < sideCount && this.parameters.generateInnerWalls; ++y) {
            for (let x = 0; x < frontCount; ++x) {
                const start = { x, y };
                const end = { x: x + 1, y };
                const wall = this.createWall(start, end);
                // wall.length = frontLength;
                walls.push(wall);
            }
        }
        // Inner vertical (side parallel)
        for (let x = 1; x < frontCount && this.parameters.generateInnerWalls; ++x) {
            for (let y = 0; y < sideCount; ++y) {
                const start = { x, y };
                const end = { x, y: y + 1 };
                const wall = this.createWall(start, end);
                // wall.length = sideLength;
                walls.push(wall);
            }
        }
        // console.log(walls.length, walls);

        return { walls, frontCount, sideCount, frontLength, sideLength };
    }

    /**
     * Geenrates columns for house by walls count
     *
     * @param {number} frontCount - number of front walls
     * @param {number} sideCount - number of side walls
     * @param {boolean} [innerColumns=false] - auto generate inner columns
     *
     * @returns {Column[]} - generated columns
     */
    generateColumns(frontCount: number, sideCount: number, innerColumns = false): Column[] {
        const columns: Column[] = [];

        for (let x = 0; x < frontCount + 1; ++x) {
            // front
            columns.push(this.createColumn({x, y: 0}, this.parameters.columnType));
            // back
            columns.push(this.createColumn({x, y: sideCount}, this.parameters.columnType));
        }

        for (let y = 1; y < sideCount; ++y) {
            // left
            columns.push(this.createColumn({x: 0, y}, this.parameters.columnType));
            // right
            columns.push(this.createColumn({x: frontCount, y}, this.parameters.columnType));
        }

        if (innerColumns) {
            for (let x = 1; x < frontCount; ++x) {
                for (let y = 1; y < sideCount; ++y) {
                    columns.push(this.createColumn({x, y}, this.parameters.columnType));
                }
            }
        }

        return columns;
    }

    /**
     * Generate new wall config
     *
     * @param {Coordinate} start - start wall from
     * @param {Coordinate} end - end wall at
     *
     * @returns {Wall} - empty wall config
     */
    createWall(start: Coordinate, end: Coordinate): Wall {
        const wall: Wall = {
            id: Configurator.lastId++,
            start,
            end,
            // length: 100,
            // fixedLength: false,
            sections_align: Align.LEFT,
            sections: [],
            customization: [],
        };

        return wall;
    }

    /**
     * Generate new column config
     *
     * @param {Coordinate} coord - coordinate of column
     * @param {string} type - type of column
     *
     * @returns {Column} - default column
     */
    createColumn(coord: Coordinate, type: string): Column {
        const column: Column = {
            id: Configurator.lastId++,
            coord,
            type
        };

        return column;
    }

    updateGutterOversize(index: number, oversize: { left?: number, right?: number, top?: number, bottom?: number } ) {
        const gutter = this.house.gutters[index];
        if (!gutter) { return; }

        if (oversize.left !== undefined) { gutter.oversize.left = oversize.left; }
        if (oversize.right !== undefined) { gutter.oversize.right = oversize.right; }
        if (oversize.top !== undefined) { gutter.oversize.top = oversize.top; }
        if (oversize.bottom !== undefined) { gutter.oversize.bottom = oversize.bottom; }
    }

    updateGutterBrackets(index: number, brackets: { start?: number, step?: number } ) {
        const gutter = this.house.gutters[index];
        if (!gutter) { return; }

        if (brackets.start !== undefined) { gutter.brackets.start = brackets.start; }
        if (brackets.step !== undefined) { gutter.brackets.step = brackets.step; }
    }

    updateGutterHolders(index: number, holders: { start?: number, step?: number, fromTop?: boolean } ) {
        const gutter = this.house.gutters[index];
        if (!gutter) { return; }

        if (holders.start !== undefined) { gutter.holders.start = holders.start; }
        if (holders.step !== undefined) { gutter.holders.step = holders.step; }
        gutter.holders.fromTop = holders.fromTop;
    }

    updateGutterMaterial(index: number, material: string) {
        const gutter = this.house.gutters[index];
        if (!gutter) { return; }

        gutter.material = material;
    }

    enableGutter(index: number, enabled: boolean) {
        const gutter = this.house.gutters[index];
        if (!gutter) { return; }

        gutter.enabled = enabled;
    }
}

export default Configurator;
