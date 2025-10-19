import SVGMap from "./2d/SVGMap";
import App from "./3d/App";
import Configurator from "./configurator/Configurator";
import {Align, Column, House, PanelType, Wall} from "./configurator/Types";
import DebugScene from "./scenes/DebugScene";
import { loadJSON } from "./Utils";

const app = new App();

// document.body.appendChild(app.canvas);
app.resize(window.innerWidth, 800);

// app.setScene(new DemoScene());
// app.setScene(new StartScene());

// For standart
//const scene = new ConfigScene();

// For debug
const scene = new DebugScene();
app.setScene(scene);

app.start();

const configurator = new Configurator();
//@ts-ignore
window.CONF = configurator;
//@ts-ignore
window.APP = app;

// 2D MAP
// const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
//     svg.setAttribute('style', 'border: 1px solid black');
//     svg.setAttribute('width', '600');
//     svg.setAttribute('height', '400');
//     svg.setAttributeNS("http://www.w3.org/2000/xmlns/", "xmlns:xlink", "http://www.w3.org/1999/xlink");
//     //document.body.appendChild(svg);
// const map = new SVGMap(svg);
// map.setScale(0.05);
// //@ts-ignore
// window.MAP = map;
//
// // Set house configuration to 2D view
// configurator.on("update", (house: House) => {
//     svg.setAttribute("width", `${100 + house.width * 0.05}`);
//     svg.setAttribute("height", `${100 + house.depth * 0.05}`);
//     map.setOffset(50, house.depth * 0.05 + 50);
//     map.setHouse(house);
// });

// Set house configuration to 3D view
configurator.on("update", (house: House) => {
    scene.setHouse(house);
});

let sectionsLoaded = false;
let columnsLoaded = false;
const run3D = () => {
    if (!sectionsLoaded || !columnsLoaded) { return; }

    app.loader.on("start", () => {
        app.canvas.style.visibility = 'hidden';
    });
    app.loader.on("complete", () => {
        app.canvas.style.visibility = '';
    });

    loadJSON("./configs/3d/scene.json").then((sceneConfig) => {
        // document.body.appendChild(svg);
        document.body.appendChild(app.canvas);
        scene.setConfig(sceneConfig);

    });
};
//
loadJSON("./configs/wall_sections.json").then((sectionsData) => {
    configurator.setWallSectionsData(sectionsData);
    scene.setWallSectionsData(sectionsData);

    sectionsLoaded = true;
    run3D();
});
loadJSON("./configs/columns.json").then((columnData) => {
    configurator.setColumnsData(columnData);
    scene.setColumnsData(columnData);

    columnsLoaded = true;
    run3D();
});

//loadJSON("./configs/3d/scene.json").then((sceneConfig) => {
//    document.body.appendChild(app.canvas);
//    document.body.appendChild(app.canvas2D);
//    scene.setConfig(sceneConfig);
//
//    loadJSON("./configs/wall_sections.json").then((sectionsData) => {
//        console.log(`Sections data loaded`);
//        configurator.setWallSectionsData(sectionsData);
//        scene.setWallSectionsData(sectionsData);
//    });
//
//});

// Function to handle button click and get values
const changeSizeButtonClick = () => {
    const widthInput = document.getElementById("width") as HTMLInputElement;
    let width = parseInt(widthInput.value ?? 8000);
    const heightInput = document.getElementById("height") as HTMLInputElement;
    const height = parseInt(heightInput.value ?? 3000);
    const depthInput = document.getElementById("depth") as HTMLInputElement;
    let depth = parseInt(depthInput.value ?? 4000);

    const MIN_WIDTH = 1914;
    const MIN_DEPTH = 1330;

    if (width < MIN_WIDTH) {
        width = MIN_WIDTH;
        widthInput.value = String(MIN_WIDTH);
    }

    if (depth < MIN_DEPTH) {
        depth = MIN_DEPTH;
        depthInput.value = String(MIN_DEPTH);
    }

    configurator.changeSize({ width, height, depth });
    configurator.onUpdate();
};

// Changes column size
const changeColumnButtonClick = () => {
    const columnInput = document.getElementById("column") as HTMLInputElement;
    const column = parseInt(columnInput.value);
    if (isNaN(column)) {
        return;
    }

    configurator.changeColumnSize(column);
    configurator.onUpdate();
};
changeColumnButtonClick();

// Changes size of walls
const changeLimitsButtonClick = () => {
    const frontInput = document.getElementById("frontLimit") as HTMLInputElement;
    const front = parseInt(frontInput.value ?? 4000);
    const sideInput = document.getElementById("sideLimit") as HTMLInputElement;
    const side = parseInt(sideInput.value ?? 5000);

    configurator.changeLimits({ width: front, depth: side });
    configurator.onUpdate();
};

const changeLengthButtonClick = () => {
    const lengthInput = document.getElementById(
        "innerLength"
    ) as HTMLInputElement;
    const length = parseInt(lengthInput.value ?? 500);

    configurator.changeRoofInner(length);
    configurator.onUpdate();
};

const changeRoofTypeClick = () => {
    const type = document.getElementById("roofType") as HTMLSelectElement;
    //@ts-ignore
    configurator.changeRoofType(type.value.toLowerCase());
    configurator.onUpdate();
};

const changeRoofAngleClick = () => {
    const type = document.getElementById("roofAngle") as HTMLSelectElement;
    //@ts-ignore
    configurator.changeRoofAngle(parseInt(type.value));
    configurator.onUpdate();
};

const changeRoofMaterialClick = () => {
    const material = document.getElementById("roofMaterial") as HTMLSelectElement;
    //@ts-ignore
    configurator.changeRoofMaterial(material.value.toLowerCase());
    configurator.onUpdate();
};

const updateWallIndex = () => {
    //зчитуємо айді панелі
    //після зчитування маю засетити значення його
    //і далі йде аплейт
    const indexSelect = document.getElementById("roofWallIndex") as HTMLSelectElement;
    const indexPanel = document.getElementById("roofWallPanel") as HTMLSelectElement;
    const indexRotation = document.getElementById("changeSidePanelWallSelect") as HTMLSelectElement;
    const index = +indexSelect.value;
    const type = indexPanel.value;
    const Rotation = +indexRotation.value;
    const customization = readCustomization();


    // panel.value = index
    // Змінює по обраному індексу наш тип панелі

    configurator.changePanel(index, type as PanelType, Rotation, customization);

    configurator.onUpdate();
};



// const changeBackPanelClick = () => {
//   const panel = document.getElementById("backSidePanel") as HTMLSelectElement;
//   configurator.changePanel(1, panel.value as PanelType);
//   configurator.onUpdate(); //для апдейту перемальовки
// };

// const changeFrontPanelClick = () => {
//   const panel = document.getElementById("frontSidePanel") as HTMLSelectElement;
//   console.log("!#$A$");
//   configurator.changePanel(0, panel.value as PanelType);
//   configurator.onUpdate();
// };

//const changeOverhangClick = () => {
//  const overhangLeft = document.getElementById(
//    "overhangLeft"
//  ) as HTMLInputElement;
//  const overhangRight = document.getElementById(
//    "overhangRight"
//  ) as HTMLInputElement;
//  const overhangFront = document.getElementById(
//    "overhangFront"
//  ) as HTMLInputElement;
//  const overhangBack = document.getElementById(
//    "overhangBack"
//  ) as HTMLInputElement;
//  const overhangLeftParsed = parseInt(overhangLeft.value ?? 100);
//  const overhangRightParsed = parseInt(overhangRight.value ?? 100);
//  const overhanFrontParsed = parseInt(overhangFront.value ?? 100);
//  const overhangBackParsed = parseInt(overhangBack.value ?? 100);
//
//  configurator.changeOverHang(
//    overhangLeftParsed,
//    overhangRightParsed,
//    overhanFrontParsed,
//    overhangBackParsed
//  );
//};

// Add event listener to the button
const svgContainer = document.getElementById("svgContainer"
) as HTMLDivElement;
const sizeButton = document.getElementById(
    "changeSizeButton"
) as HTMLButtonElement;
sizeButton.addEventListener("click", changeSizeButtonClick);
const columnButton = document.getElementById(
    "changeColumnButton"
) as HTMLButtonElement;
columnButton.addEventListener("click", changeColumnButtonClick);
const limitsButton = document.getElementById(
    "changeLimitsButton"
) as HTMLButtonElement;
limitsButton.addEventListener("click", changeLimitsButtonClick);
const lengthButton = document.getElementById(
    "changeLengthButton"
) as HTMLButtonElement;
lengthButton.addEventListener("click", changeLengthButtonClick);
//const overhangButton = document.getElementById(
//  "changeOverhangButton"
//) as HTMLButtonElement;
//overhangButton.addEventListener("click", changeOverhangClick);
const roofTypeButton = document.getElementById(
    "changeRoofTypeButton"
) as HTMLButtonElement;
roofTypeButton.addEventListener("click", changeRoofTypeClick);
const roofMaterialButton = document.getElementById(
    "changeRoofMaterialButton"
) as HTMLButtonElement;
roofMaterialButton.addEventListener("click", changeRoofMaterialClick);
const roofWallPanelButton = document.getElementById(
    "roofWallPanelButton"
) as HTMLButtonElement;
roofWallPanelButton.addEventListener("click", updateWallIndex)

// const backPanelButton = document.getElementById(
//   "backSidePanelButton"
// ) as HTMLButtonElement;
// backPanelButton.addEventListener("click", changeBackPanelClick);

// const frontPanelButton = document.getElementById(
//   "frontSidePanelButton"
// ) as HTMLButtonElement;
// frontPanelButton.addEventListener("click", changeFrontPanelClick);

// Wall selection
const roofAngleButton = document.getElementById(
    "changeRoofAngleButton"
) as HTMLButtonElement;
roofAngleButton.addEventListener("click", changeRoofAngleClick);
// Wall selection, wall list
const wallSelect = document.getElementById("wallSelect") as HTMLSelectElement;
const wallSelectIds: string[] = [];
const addWallSelectOption = (wall: Wall) => {
    if (wallSelectIds.indexOf(`${wall.id}`) !== -1) {
        return;
    }
    wallSelectIds.push(`${wall.id}`);
    const option = document.createElement("option");
    option.value = `${wall.id}`;
    option.text = `${wall.id}: [${wall.start.x}; ${wall.start.y}] => [${wall.end.x}; ${wall.end.y}]`;
    wallSelect.appendChild(option);
};

const removeWallSectionOption = (id: string) => {
    wallSelectIds.splice(wallSelectIds.indexOf(id), 1);
    const option = Array.from(wallSelect.options).find(
        (option) => option.value === id
    );
    option?.remove();
    if (wallSelect.value === id) {
        wallSelect.value = "None";
    }
};

configurator.on("update", (house: House) => {
    // remove deleted walls
    for (let i = 0; i < wallSelectIds.length; ++i) {
        const id = wallSelectIds[i];
        const wall = house.walls.find((wall) => id === `${wall.id}`);
        if (!wall) {
            removeWallSectionOption(id);
            i--;
        }
    }
    // only new walls added to the list
    house.walls.forEach((wall) => {
        addWallSelectOption(wall);
    });
});

configurator.on("update", (house: House) => {
    // remove deleted walls
    const indexSelect = document.getElementById("roofWallIndex") as HTMLSelectElement;
    for (let i = 2; i < indexSelect.options.length;) {
        indexSelect.options[i].remove();
    }
    for (let i = 2; i < house.frontCount + 1; i++) {
        const option = document.createElement("option");
        option.value = `${i}`;
        option.text = `center = ${i - 1}`;
        indexSelect.appendChild(option);
    }
});

wallSelect.addEventListener("change", () => {
    if (!wallSelect.value || wallSelect.value === "none") {
        scene.resetCamera();
    } else {
        //переводиться на айдішнік
        scene.focusOn(wallSelect.value);
    }
});
const selectWallButton = document.getElementById("selectWallButton") as HTMLButtonElement;
selectWallButton.addEventListener("click", () => {
    scene.selecting = true;
});


scene.on("wall-click", (wallId: string) => {
    wallSelect.value = wallId;
    scene.focusOn(wallId);
});

const columnCheck = (column: Column) => {
    const walls = [];
    // make default column
    configurator.setColumnType(column.id, "wood");
    // get all walls around column
    walls.push(...configurator.getWallsAroundCoord(column.coord));
    // check, if any wall has brick in type
    let bricks = false;
    for (let i = 0; i < walls.length; ++i) {
        for (let j = 0; j < walls[i].sections.length; ++j) {
            const section = walls[i].sections[j];
            bricks = bricks || section.type.includes("brick");
        }
    }
    configurator.setColumnType(column.id, bricks ? "concrete_wood" : "wood");
};

// change wall type
const wallTypeSelect = document.getElementById("wallTypeSelect") as HTMLSelectElement;
const switchWallTypeButton = document.getElementById("switchWallType") as HTMLButtonElement;
switchWallTypeButton.addEventListener("click", () => {
    const currentId = parseInt(wallSelect.value);
    if (isNaN(currentId)) {
        return;
    }
    const wall = configurator.getWallById(currentId);
    if (!wall) {
        return;
    }
    const type = wall.sections[wall.sections.length - 1]?.type;
    if (!type) {
        return;
    }
    //const fillType = type === "empty" ? "wood_fill" : "empty";
    const fillType = wallTypeSelect.value;

    const customizations = readCustomization();

    // here in the 'if' a list of wall types that changes last section
    if (fillType === "empty" ||
        fillType === "wall_potdeksel" ||
        fillType === "wall_potdeksel2"
    ) {
        //configurator.removeSectionFromWall(currentId, 0);
        configurator.addSectionToWall(currentId, fillType, customizations);
    } else {
        configurator.removeSectionsFromWall(currentId);
        configurator.addSectionToWall(currentId, fillType, customizations);
    }

    // brick wall and concrete columns
    let column = configurator.getColumnByCoord(wall.start);
    if (column) {
        columnCheck(column);
    }
    column = configurator.getColumnByCoord(wall.end);
    if (column) {
        columnCheck(column);
    }

    configurator.onUpdate();
});

const deleteWallButton = document.getElementById(
    "deleteWall"
) as HTMLButtonElement;
deleteWallButton.addEventListener("click", () => {
    const currentId = parseInt(wallSelect.value);
    if (isNaN(currentId)) {
        return;
    }

    configurator.removeWall(currentId, true);
    configurator.onUpdate();
});

const changeAlignButton = document.getElementById("changeAlign") as HTMLButtonElement;
changeAlignButton.addEventListener("click", () => {
    const currentId = parseInt(wallSelect.value);
    if (isNaN(currentId)) {
        return;
    }
    const wall = configurator.getWallById(currentId);
    if (!wall) {
        return;
    }

    configurator.setWallAlign(currentId, wall.sections_align === Align.LEFT ? Align.RIGHT : Align.LEFT);
    configurator.onUpdate();
});

const addWallButton = document.getElementById("addWall") as HTMLButtonElement;
addWallButton.addEventListener("click", () => {
    const startXInput = document.getElementById("startX") as HTMLInputElement;
    const startX = parseInt(startXInput.value);
    if (isNaN(startX)) {
        return;
    }
    const startYInput = document.getElementById("startY") as HTMLInputElement;
    const startY = parseInt(startYInput.value);
    if (isNaN(startY)) {
        return;
    }
    const endXInput = document.getElementById("endX") as HTMLInputElement;
    const endX = parseInt(endXInput.value);
    if (isNaN(endX)) {
        return;
    }
    const endYInput = document.getElementById("endY") as HTMLInputElement;
    const endY = parseInt(endYInput.value);
    if (isNaN(endY)) {
        return;
    }

    configurator.addWall({ x: startX, y: startY }, { x: endX, y: endY });
    configurator.onUpdate();
});

const addSectionButton = document.getElementById(
    "addSection"
) as HTMLButtonElement;
const removeSectionButton = document.getElementById(
    "removeSection"
) as HTMLButtonElement;
const sectionSelect = document.getElementById(
    "sectionSelect"
) as HTMLSelectElement;
addSectionButton.addEventListener("click", () => {
    const wallId = parseInt(wallSelect.value);
    if (isNaN(wallId)) {
        return;
    }

    const section = sectionSelect.value || undefined;
    if (!section) {
        return;
    }

    const separatorE = document.getElementById("separatorSelect") as HTMLSelectElement;
    const separator = separatorE.value === '' ? undefined : separatorE.value;

    if (configurator.canAddSectionToWall(wallId, section)) {
        configurator.addSectionToWall(wallId, section, readCustomization(), separator);
        configurator.onUpdate();
    }
});
removeSectionButton.addEventListener("click", () => {
    const wallId = parseInt(wallSelect.value);
    if (isNaN(wallId)) {
        return;
    }

    configurator.removeSectionFromWall(wallId, 0);
    configurator.onUpdate();
});

// Customizations

const readCustomization = () => {
    const customizations = [];
    const dark = document.getElementById("customDark") as HTMLInputElement;
    if (dark.checked) { customizations.push("dark"); }
    const darkInner = document.getElementById("customDarkInner") as HTMLInputElement;
    if (darkInner.checked) { customizations.push("dark_inner"); }
    const darkWindow = document.getElementById("customDarkWindow") as HTMLInputElement;
    if (darkWindow.checked) { customizations.push("dark_window"); }
    const darkDoor = document.getElementById("customDarkDoor") as HTMLInputElement;
    if (darkDoor.checked) { customizations.push("dark_door"); }

    const painted = document.getElementById("customPainted") as HTMLInputElement;
    if (painted.checked) { customizations.push("painted"); }
    const paintedInner = document.getElementById("customPaintedInner") as HTMLInputElement;
    if (paintedInner.checked) { customizations.push("painted_inner"); }
    const paintedWindow = document.getElementById("customPaintedWindow") as HTMLInputElement;
    if (paintedWindow.checked) { customizations.push("painted_window"); }
    const paintedDoor = document.getElementById("customPaintedDoor") as HTMLInputElement;
    if (paintedDoor.checked) { customizations.push("painted_door"); }

    const white = document.getElementById("customWhite") as HTMLInputElement;
    if (white.checked) { customizations.push("white"); }
    const whiteInner = document.getElementById("customWhiteInner") as HTMLInputElement;
    if (whiteInner.checked) { customizations.push("white_inner"); }
    const whiteWindow = document.getElementById("customWhiteWindow") as HTMLInputElement;
    if (whiteWindow.checked) { customizations.push("white_window"); }
    const whiteDoor = document.getElementById("customWhiteDoor") as HTMLInputElement;
    if (whiteDoor.checked) { customizations.push("white_door"); }

    const vezelplaat = document.getElementById("customVezelplaat") as HTMLInputElement;
    if (vezelplaat.checked) { customizations.push("vezelplaat"); }
    const windowWood = document.getElementById("customWindowWood") as HTMLInputElement;
    if (windowWood.checked) { customizations.push("window_wood"); }
    const metalicRing = document.getElementById("customMetalicRing") as HTMLInputElement;
    if (metalicRing.checked) { customizations.push("metalic"); }
    return customizations;
};

const customSetButton = document.getElementById("customSetButton") as HTMLButtonElement;
customSetButton.addEventListener("click", () => {
    const customizations = readCustomization();

    const wallId = parseInt(wallSelect.value);
    if (isNaN(wallId)) {
        return;
    }

    configurator.setCustomizationToWallSection(wallId, 0, customizations);
    configurator.onUpdate();
});

const customSetButtonRoof = document.getElementById("customSetRoofButton") as HTMLButtonElement;
customSetButtonRoof.addEventListener("click", () => {
    const customizations = readCustomization();
    configurator.changeRoofCustomization(customizations);
    configurator.onUpdate();
});

// COLUMN

const columnSelect = document.getElementById("columnSelect") as HTMLSelectElement;
const columnSelectIds: string[] = [];

const addColumnSelectOption = (column: Column) => {
    if (columnSelectIds.indexOf(`${column.id}`) !== -1) {
        return;
    }
    columnSelectIds.push(`${column.id}`);
    const option = document.createElement("option");
    option.value = `${column.id}`;
    option.text = `${column.id}: [${column.coord.x}; ${column.coord.y}]`;
    columnSelect.appendChild(option);
};

const removeColumnSectionOption = (id: string) => {
    columnSelectIds.splice(columnSelectIds.indexOf(id), 1);
    const option = Array.from(columnSelect.options).find(
        (option) => option.value === id
    );
    option?.remove();
    if (columnSelect.value === id) {
        columnSelect.value = "none";
    }
};

configurator.on("update", (house: House) => {
    // remove deleted columns
    for (let i = 0; i < columnSelectIds.length; ++i) {
        const id = columnSelectIds[i];
        const column = house.columns.find((column) => id === `${column.id}`);
        if (!column) {
            removeColumnSectionOption(id);
            i--;
        }
    }
    // only new columns added to the list
    house.columns.forEach((column) => {
        addColumnSelectOption(column);
    });
});

const columnTypeSelect = document.getElementById("columnTypeSelect") as HTMLSelectElement;
const switchColumnTypeButton = document.getElementById("switchColumnType") as HTMLButtonElement;
switchColumnTypeButton.addEventListener("click", () => {
    const currentId = parseInt(columnSelect.value);
    if (isNaN(currentId)) {
        return;
    }
    const column = configurator.getColumnById(currentId);
    if (!column) {
        return;
    }
    const type = columnTypeSelect.value;
    configurator.setColumnType(column.id, type);
    configurator.onUpdate();
});

const gutterUpdateOversize = document.getElementById("gutterUpdateOversize") as HTMLButtonElement;
gutterUpdateOversize.addEventListener("click", () => {
    const gole = document.getElementById("gutterOversizeLeft") as HTMLInputElement;
    const gore = document.getElementById("gutterOversizeRight") as HTMLInputElement;
    const gote = document.getElementById("gutterOversizeTop") as HTMLInputElement;
    const gobe = document.getElementById("gutterOversizeBottom") as HTMLInputElement;

    const left = +gole.value;
    const right = +gore.value;
    const top = +gote.value;
    const bottom = +gobe.value;

    const gse = document.getElementById("gutterSide") as HTMLSelectElement;
    const side = +gse.value; // 0 - front, 1 - back

    configurator.updateGutterOversize(side, { left, right, top, bottom });
    configurator.onUpdate();
});

const gutterUpdateBrackets = document.getElementById("gutterUpdateBrackets") as HTMLButtonElement;
gutterUpdateBrackets.addEventListener("click", () => {
    const starte = document.getElementById("gutterBracketsStart") as HTMLInputElement;
    const stepe = document.getElementById("gutterBracketsStep") as HTMLInputElement;

    const start = +starte.value;
    const step = +stepe.value;

    const gse = document.getElementById("gutterSide") as HTMLSelectElement;
    const side = +gse.value; // 0 - front, 1 - back

    configurator.updateGutterBrackets(side, { start, step });
    configurator.onUpdate();
});

const gutterUpdateHolders = document.getElementById("gutterUpdateHolders") as HTMLButtonElement;
gutterUpdateHolders.addEventListener("click", () => {
    const starte = document.getElementById("gutterHoldersStart") as HTMLInputElement;
    const stepe = document.getElementById("gutterHoldersStep") as HTMLInputElement;
    const tope = document.getElementById("gutterHoldersTop") as HTMLInputElement;

    const start = +starte.value;
    const step = +stepe.value;
    const fromTop = tope.checked;

    const gse = document.getElementById("gutterSide") as HTMLSelectElement;
    const side = +gse.value; // 0 - front, 1 - back

    configurator.updateGutterHolders(side, { start, step, fromTop });
    configurator.onUpdate();
});

const gutterEnable = document.getElementById("gutterEnable") as HTMLButtonElement;
gutterEnable.addEventListener("click", () => {
    const gse = document.getElementById("gutterSide") as HTMLSelectElement;
    const side = +gse.value; // 0 - front, 1 - back

    configurator.enableGutter(side, true);
    configurator.onUpdate();
});
const gutterDisable = document.getElementById("gutterDisable") as HTMLButtonElement;
gutterDisable.addEventListener("click", () => {
    const gse = document.getElementById("gutterSide") as HTMLSelectElement;
    const side = +gse.value; // 0 - front, 1 - back

    configurator.enableGutter(side, false);
    configurator.onUpdate();
});
// gutter material
const gutterMaterialSet = document.getElementById("gutterMaterialSet") as HTMLButtonElement;
gutterMaterialSet.addEventListener("click", () => {
    const gse = document.getElementById("gutterSide") as HTMLSelectElement;
    const side = +gse.value; // 0 - front, 1 - back

    const gsm = document.getElementById("gutterMaterial") as HTMLSelectElement;
    const material = gsm.value;

    configurator.updateGutterMaterial(side, material);
    configurator.onUpdate();

});

const fixButton = document.getElementById("fixButton") as HTMLButtonElement;
fixButton?.addEventListener("click", () => {
    const leftInput = document.getElementById("fixLeft") as HTMLInputElement;
    const rightInput = document.getElementById("fixRight") as HTMLInputElement;
    const frontInput = document.getElementById("fixFront") as HTMLInputElement;
    const backInput = document.getElementById("fixBack") as HTMLInputElement;

    const left = parseInt(leftInput.value);
    const right = parseInt(rightInput.value);
    const front = parseInt(frontInput.value);
    const back = parseInt(backInput.value);

    const data = {
        left: isNaN(left) ? 0 : left,
        right: isNaN(right) ? 0 : right,
        front: isNaN(front) ? 0 : front,
        back: isNaN(back) ? 0 : back,
    }

    configurator.setFixedLength(data);
    configurator.onUpdate();
});
