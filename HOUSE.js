const HOUSE_limits = {
    width: {
        min: 3000,
        max: 20000,
    },
    height: {
        min: 3000,
        max: 3000,
    },
    depth: {
        min: 3000,
        max: 8000
    }
};

const WALL_SECTIONS = [
    {
        type: 'empty',
        name: 'Empty',
        size: {
            min: 0, max: 999999999
        },
        beam_after: false,
    },
    {
        type: 'wood_fill',
        name: 'Wood',
        size: {
            min: 0, max: 999999999
        },
        beam_after: true
    },
    {
        type: 'beam',
        name: 'Beam',
        size: {
            min: 150, max: 150
        },
        beam_after: false,
    },
    {
        type: 'zhaluzi',
        name: '',
        size: {
            min: 1000, max: 1000
        },
        beam_after: false,
    },
    {
        type: 'glass_1',
        name: 'Glass 1m',
        size: {
            min: 1000, max: 1000
        },
        beam_after: true,
    },
    {
        type: 'glass_2',
        name: 'Glass 2m',
        size: {
            min: 2000, max: 2000
        },
        beam_after: true,
    },
    {
        type: 'glass_panel_2',
        name: 'Glass panel 2 sections',
        size: {
            min: 2000, max: 2000,
        },
        beam_after: true,
    },
    {
        type: 'glass_panel_3',
        name: 'Glass panel 3 sections',
        size: {
            min: 2500, max: 3000
        },
        beam_after: true,
    },
    {
        type: 'glass_panel_4',
        name: 'Glass panel 4 sections',
        size: {
            min: 3500, max: 4000
        },
        beam_after: true,
    },
];

const WALL_CANOPY = [
    {
        type: 'wood',
        name: 'Wood'
    },
    {
        type: 'window',
        name: 'Window'
    },
    {
        type: 'door_handle_right',
        name: 'Door with handle at right'
    },
    {
        type: 'door_handle_left',
        name: 'Door with handle at left'
    },
    {
        type: 'doors_double',
        name: 'Double doors'
    },
    {
        type: 'door_window_right',
        name: 'Door with right window'
    },
    {
        type: 'door_window_left',
        name: 'Door with window at left'
    },
];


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
//   ||           ||           ||           ||
//   ||           ||           ||           ||
//   ||           ||           ||           ||
// (0, 0) ===== (1, 0) ===== (2, 0) ===== (3, 0)
//
// wall coordinates is 2 pillars (start and end)

const WALL_example = {
    // wall coordinate by 2 pillars coordinate, start and end makes direction
    start: {
        x: 0, y: 0
    },
    end: {
        x: 1, y: 0
    },

    type: 'section' | 'canopy', // wall type: one of list
    sections: [ types ], // if type === section, contain sections of this wall, see list above WALL_SECTIONS
    canopy: type, // if type === canopy, equal to canopy wall type, see list above WALL_CANOPY
    customization: [ inner_custom, outer_custom ] // defines by wall direction, left -> right. can be 'cRRGGBB' represents colot, can be 'mNAME' represents material
};

const ROOF_example = [
    {
        type: 'flat' | 'edge' | 'triangle' | 'houseflat', // root type, one of list
        // Additional parameters
        overhang: { 
            left: 0,
            front: 0,
            right: 0,
            back: 0
        },
        angle: 0,
        inner_distance: 500,
        material: ''
    },
];


const HOUSE_example = {
    width: 3000, // width of house in mm
    height: 3000, // height of house in mm
    depth: 2000, // depth of house in mm
    wall_sizes: {
        width: 4000, // max width of wall at front/back
        depth: 4000, // max width of wall at left/right
    },
    walls: [ // Array with active walls
        // look at WALL_example
    ],
    root: {} // Roof of the house, look at ROOF_example
};

// For creating and editing house config, we need to create HOUSE validator.
// API
// set length
// set depth
// set height - inactive
// set wall_sizes which is used to calculate number of pillars
// add wall
// - start pillar
// - end pillar
// - type
// - type data
// - colors
//
// add section to wall
// - which wall (look into house walls)
// - section type
// - section length
// +++ if prev section has beam_after option, add beam section first
//
// validate functions
// => validate wall - check sections inside wall to wall length (return true if wall is valid, false if invalid)
// => validate house => check all walls based on size of house
