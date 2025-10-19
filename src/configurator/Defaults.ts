import { House } from "./Types";

export const EMPTY_HOUSE_CONFIG: House = {
    size_limits: { 
        width: 4000,
        depth: 5000
    },
    width: 1914,
    height: 3000,
    depth: 2330,
    frontCount: 0,
    frontLength: [],
    sideCount: 0,
    sideLength: [],
    walls: [],
    columns: [],
    column_size: 200,
    roof: {
        type: 'zadeldak',
        customization: [],
        name: "roof name",
        overhang: {
            left: 500,
            front: 500,
            right: 500,
            back: 500,
        },
        lowerlength: {
            // продовження даху (kapcshur)
            front: 0,
            back: 0,
        },
        angle: 40, // central angle for triangle type
        inner_distance: 500,
        material: 'isolated plates',
        walls: [{type: 'empty', rotation: 0, customization: []}, {type: 'empty', rotation: 1, customization: []}],
        // frontSidePanel: 'empty',
        // backSidePanel: 'empty'
    },
    gutters: [
        {
            oversize: {
                left: 200,
                right: 200,
                top: 100,
                bottom: 0
            },
            brackets: {
                start: 60,
                step: 600
            },
            holders: {
                start: 450,
                step: 1300,
                //fromTop: true
            }
        },
        {
            oversize: {
                left: 200,
                right: 200,
                top: 100,
                bottom: 0
            },
            brackets: {
                start: 60,
                step: 600
            },
            holders: {
                start: 450,
                step: 1300,
                //fromTop: true
            }
        }
    ]
};
