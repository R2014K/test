import { House, WallSection } from "../configurator/Types";

class SVGSection {
    element: SVGElement;
    images: SVGImageElement[] = [];
    rects: SVGRectElement[] = [];
    config?: SVGSectionConfig;

    data?: WallSection;
    house?: House;

    x: number = 0;
    y: number = 0;
    rotation: number = 0;

    active: boolean = true;

    constructor(){
        this.element = document.createElementNS("http://www.w3.org/2000/svg", "g");
    }

    update(data: WallSection, house: House, scale: number = 0.1){
        this.data = data;
        this.house = house;

        const sectionWidth = data.length;
        const sectionHeight = 100;

        for (let i = 0; i < this.rects.length; ++i) {
            const rect = this.rects[i];
            const config = this.config?.rects[i];
            if (!config) { continue; }

            const x = config.x.a * sectionWidth + config.x.b;
            const y = config.y.a * sectionHeight + config.y.b;
            const width = config.width.a * sectionWidth + config.width.b;
            const height = config.height.a * sectionHeight + config.height.b;
            const rotation = config.rotation;

            rect.setAttribute("x", `${x * scale}`);
            rect.setAttribute("y", `${y * scale}`);
            rect.setAttribute("width", `${width * scale}`);
            rect.setAttribute("height", `${height * scale}`);
            rect.setAttribute("transform", `rotate(${rotation}, ${x*scale}, ${y*scale})`);
        }

        for (let i = 0; i < this.images.length; ++i) {
            const image = this.images[i];
            const config = this.config?.images[i];
            if (!config) { continue; }
            
            const x = config.x.a * sectionWidth + config.x.b;
            const y = config.y.a * sectionHeight + config.y.b;
            const rotation = config.rotation;

            const cscale = {
                x: config.scale.x,
                y: config.scale.y
            };
            if (config.initial) {
                cscale.x *= sectionWidth / config.initial.x;
            }

            image.setAttribute("x", `${x * scale}`);
            image.setAttribute("y", `${y * scale}`);
            image.setAttribute("transform", `rotate(${rotation}, ${x*scale}, ${y*scale}) scale(${cscale.x}, ${cscale.y})`);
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

    create(type: string) {
        const config = SVGSection.types.find((c: SVGSectionConfig) => c.types.includes(type)) ?? SVGSection.defaultType;

        this.config = config;

        config.rects.forEach((rc) => {
            const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
            rect.setAttribute("fill", rc.fill);
            this.element.appendChild(rect);
            this.rects.push(rect);
        });

        config.images.forEach((ic) => {
            const image = document.createElementNS("http://www.w3.org/2000/svg", "image");
            image.setAttributeNS("http://www.w3.org/1999/xlink", "href", ic.url);
            this.element.appendChild(image);
            this.images.push(image);
        });
    }

    static types: SVGSectionConfig[] = [
        {
            types: [
                'beam', 'concrete_beam'
            ],
            images: [
            ],
            rects: [
                {
                    x: { a: 0, b: 0 },
                    y: { a: 0, b: -100 },
                    width: { a: 1, b: 0 },
                    height: { a: 0, b: 200 },
                    rotation: 0,
                    fill: "#000000"
                }
            ],
        },
        {
            types: [
                'empty',
            ],
            images: [
            ],
            rects: [
            ],
        },
        {
            types: [
                'glass_1m',
            ],
            images: [
                {
                    url: './assets/2d/svg/Glaskozijn_window_2m.svg',
                    x: { a: 0, b: -10 },
                    y: { a: 0, b: -20 },
                    scale: { x: 0.305, y: 1},
                    rotation: 0
                },
            ],
            rects: [
            ],
        },
        {
            types: [
                'glass_2m',
            ],
            images: [
                {
                    url: './assets/2d/svg/Glaskozijn_window_2m.svg',
                    x: { a: 0, b: -10 },
                    y: { a: 0, b: -20 },
                    scale: { x: 0.61, y: 1},
                    rotation: 0
                },
            ],
            rects: [
            ],
        },
        {
            types: [
                'zhaluzi',
            ],
            images: [
                {
                    url: './assets/2d/svg/shutters.svg',
                    x: { a: 0, b: -2 },
                    y: { a: 0, b: -100 },
                    scale: { x: 0.725, y: 1},
                    rotation: 0
                },
            ],
            rects: [
            ],
        },
        {
            types: [
                'glass_door_4m',
            ],
            images: [
                {
                    url: './assets/2d/svg/sliding_doors_4sections.svg',
                    x: { a: 0, b: -2 },
                    y: { a: 0, b: -125 },
                    scale: { x: 0.815, y: 0.74},
                    initial: { x: 4000 },
                    rotation: 0
                },
            ],
            rects: [
            ],
        },
        {
            types: [
                'glass_door_3m',
            ],
            images: [
                {
                    url: './assets/2d/svg/sliding_doors_3sections.svg',
                    x: { a: 0, b: -20 },
                    y: { a: 0, b: -110 },
                    scale: { x: 0.73, y: 0.825},
                    initial: { x: 3000 },
                    rotation: 0
                },
            ],
            rects: [
            ],
        },
        {
            types: [
                'glass_door_2m',
            ],
            images: [
                {
                    url: './assets/2d/svg/sliding_doors_2sections.svg',
                    x: { a: 0, b: -5 },
                    y: { a: 0, b: -125 },
                    scale: { x: 0.82, y: 0.825},
                    initial: { x: 2000 },
                    rotation: 0
                },
            ],
            rects: [
            ],
        },
        {
            types: [
                'wall_blockhut_window_door_right',
                'wall_potdeksel_window_door_right',
                'wall_potdeksel2_window_door_right',
                'brick_potdeksel_window_door_right',
                'brick_potdeksel2_window_door_right'
            ],
            images: [
                {
                    url: './assets/2d/svg/door.svg',
                    x: { a: 0.666666, b: -650 },
                    y: { a: 0, b: -650 },
                    scale: { x: 1, y: -1},
                    rotation: 0
                },
                {
                    url: './assets/2d/svg/simple_window.svg',
                    x: { a: 0.333333, b: -900 },
                    y: { a: 0, b: 110 },
                    scale: { x: 1, y: 1},
                    rotation: -90
                },
            ],
            rects: [
                {
                    x: { a: 0, b: 0 },
                    y: { a: 0, b: 0 },
                    width: { a: 0.333333, b: -850 },
                    height: { a: 1, b: 0 },
                    rotation: 0,
                    fill: "#000000"
                },
                {
                    x: { a: 0.333333, b: -50 },
                    y: { a: 0, b: 0 },
                    width: { a: 0.333333, b: -500 },
                    height: { a: 1, b: 0 },
                    rotation: 0,
                    fill: "#000000"
                },
                {
                    x: { a: 0.666666, b: 850 },
                    y: { a: 0, b: 0 },
                    width: { a: 0.333333, b: -850 },
                    height: { a: 1, b: 0 },
                    rotation: 0,
                    fill: "#000000"
                }
            ],
        },
        {
            types: [
                'wall_blockhut_window_door_left',
                'wall_potdeksel_window_door_left',
                'wall_potdeksel2_window_door_left',
                'brick_potdeksel_window_door_left',
                'brick_potdeksel2_window_door_left'
            ],
            images: [
                {
                    url: './assets/2d/svg/door.svg',
                    x: { a: 0.333333, b: 650 },
                    y: { a: 0, b: 650 },
                    scale: { x: 1, y: 1},
                    rotation: 180
                },
                {
                    url: './assets/2d/svg/simple_window.svg',
                    x: { a: 0.666666, b: -250 },
                    y: { a: 0, b: 110 },
                    scale: { x: 1, y: 1},
                    rotation: -90
                },
            ],
            rects: [
                {
                    x: { a: 0, b: 0 },
                    y: { a: 0, b: 0 },
                    width: { a: 0.333333, b: -850 },
                    height: { a: 1, b: 0 },
                    rotation: 0,
                    fill: "#000000"
                },
                {
                    x: { a: 0.333333, b: 650 },
                    y: { a: 0, b: 0 },
                    width: { a: 0.333333, b: -500 },
                    height: { a: 1, b: 0 },
                    rotation: 0,
                    fill: "#000000"
                },
                {
                    x: { a: 0.666666, b: 500 },
                    y: { a: 0, b: 0 },
                    width: { a: 0.333333, b: -500 },
                    height: { a: 1, b: 0 },
                    rotation: 0,
                    fill: "#000000"
                }
            ],
        },
        {
            types: [
                'wall_blockhut_window2_800x1200',
                'wall_potdeksel_window2_800x1200',
                'wall_potdeksel2_window2_800x1200',
                'brick_potdeksel_window2_800x1200',
                'brick_potdeksel2_window2_800x1200'
            ],
            images: [
                {
                    url: './assets/2d/svg/simple_window.svg',
                    x: { a: 0.333333, b: -750 },
                    y: { a: 0, b: 110 },
                    scale: { x: 1, y: 1},
                    rotation: -90
                },
                {
                    url: './assets/2d/svg/simple_window.svg',
                    x: { a: 0.666666, b: -350 },
                    y: { a: 0, b: 110 },
                    scale: { x: 1, y: 1},
                    rotation: -90
                },
            ],
            rects: [
                {
                    x: { a: 0, b: 0 },
                    y: { a: 0, b: 0 },
                    width: { a: 0.333333, b: -500 },
                    height: { a: 1, b: 0 },
                    rotation: 0,
                    fill: "#000000"
                },
                {
                    x: { a: 0.333333, b: 300 },
                    y: { a: 0, b: 0 },
                    width: { a: 0.333333, b: -500 },
                    height: { a: 1, b: 0 },
                    rotation: 0,
                    fill: "#000000"
                },
                {
                    x: { a: 0.666666, b: 500 },
                    y: { a: 0, b: 0 },
                    width: { a: 0.333333, b: -500 },
                    height: { a: 1, b: 0 },
                    rotation: 0,
                    fill: "#000000"
                }
            ],
        },
        {
            types: [
                'wall_blockhut_window_800x1200',
                'wall_potdeksel_window_800x1200',
                'wall_potdeksel2_window_800x1200',
                'brick_potdeksel_window_800x1200',
                'brick_potdeksel2_window_800x1200'
            ],
            images: [
                {
                    url: './assets/2d/svg/simple_window.svg',
                    x: { a: 0.5, b: -550 },
                    y: { a: 0, b: 110 },
                    scale: { x: 1, y: 1},
                    rotation: -90
                }
            ],
            rects: [
                {
                    x: { a: 0, b: 0 },
                    y: { a: 0, b: 0 },
                    width: { a: 0.5, b: -500 },
                    height: { a: 1, b: 0 },
                    rotation: 0,
                    fill: "#000000"
                },
                {
                    x: { a: 0.5, b: 500 },
                    y: { a: 0, b: 0 },
                    width: { a: 0.5, b: -500 },
                    height: { a: 1, b: 0 },
                    rotation: 0,
                    fill: "#000000"
                }
            ],
        },
        {
            types: [
                'wall_blockhut_garage_door',
                'wall_potdeksel_garage_door',
                'wall_potdeksel2_garage_door',
                'brick_potdeksel_garage_door',
                'brick_potdeksel2_garage_door'
            ],
            images: [
                {
                    url: './assets/2d/svg/garage_door.svg',
                    x: { a: 0.5, b: -1600 },
                    y: { a: 0, b: -1000 },
                    scale: { x: 1, y: 1},
                    rotation: 0
                }
            ],
            rects: [
                {
                    x: { a: 0, b: 0 },
                    y: { a: 0, b: 0 },
                    width: { a: 0.5, b: -1550 },
                    height: { a: 1, b: 0 },
                    rotation: 0,
                    fill: "#000000"
                },
                {
                    x: { a: 0.5, b: 1550 },
                    y: { a: 0, b: 0 },
                    width: { a: 0.5, b: -1550 },
                    height: { a: 1, b: 0 },
                    rotation: 0,
                    fill: "#000000"
                }
            ],
        },
        {
            types: [
                'wall_blockhut_double_door',
                'wall_potdeksel_double_door',
                'wall_potdeksel2_double_door',
                'brick_potdeksel_double_door',
                'brick_potdeksel2_double_door'
            ],
            images: [
                {
                    url: './assets/2d/svg/double_doors.svg',
                    x: { a: 0.5, b: -1450 },
                    y: { a: 0, b: -50 },
                    scale: { x: 1, y: 1},
                    rotation: 0
                }
            ],
            rects: [
                {
                    x: { a: 0, b: 0 },
                    y: { a: 0, b: 0 },
                    width: { a: 0.5, b: -1400 },
                    height: { a: 1, b: 0 },
                    rotation: 0,
                    fill: "#000000"
                },
                {
                    x: { a: 0.5, b: 1400 },
                    y: { a: 0, b: 0 },
                    width: { a: 0.5, b: -1400 },
                    height: { a: 1, b: 0 },
                    rotation: 0,
                    fill: "#000000"
                }
            ],
        },
        {
            types: [
                'wall_blockhut_door_right',
                'wall_potdeksel_door_right',
                'wall_potdeksel2_door_right',
                'brick_potdeksel_door_right',
                'brick_potdeksel2_door_right'
            ],
            images: [
                {
                    url: './assets/2d/svg/door.svg',
                    x: { a: 0.5, b: -800 },
                    y: { a: 0, b: -650 },
                    scale: { x: 1, y: -1},
                    rotation: 0
                }
            ],
            rects: [
                {
                    x: { a: 0, b: 0 },
                    y: { a: 0, b: 0 },
                    width: { a: 0.5, b: -750 },
                    height: { a: 1, b: 0 },
                    rotation: 0,
                    fill: "#000000"
                },
                {
                    x: { a: 0.5, b: 750 },
                    y: { a: 0, b: 0 },
                    width: { a: 0.5, b: -750 },
                    height: { a: 1, b: 0 },
                    rotation: 0,
                    fill: "#000000"
                }
            ],
        },
        {
            types: [
                'wall_blockhut_door_left',
                'wall_potdeksel_door_left',
                'wall_potdeksel2_door_left',
                'brick_potdeksel_door_left',
                'brick_potdeksel2_door_left'
            ],
            images: [
                {
                    url: './assets/2d/svg/door.svg',
                    x: { a: 0.5, b: 800 },
                    y: { a: 0, b: 650 },
                    scale: { x: 1, y: 1},
                    rotation: 180
                }
            ],
            rects: [
                {
                    x: { a: 0, b: 0 },
                    y: { a: 0, b: 0 },
                    width: { a: 0.5, b: -750 },
                    height: { a: 1, b: 0 },
                    rotation: 0,
                    fill: "#000000"
                },
                {
                    x: { a: 0.5, b: 750 },
                    y: { a: 0, b: 0 },
                    width: { a: 0.5, b: -750 },
                    height: { a: 1, b: 0 },
                    rotation: 0,
                    fill: "#000000"
                }
            ],
        }
    ];

    static defaultType: SVGSectionConfig = {
        types: [],
        images: [],
        rects: [
            {
                x: { a: 0, b: 0 },
                y: { a: 0, b: 0 },
                width: { a: 1, b: 0 },
                height: { a: 1, b: 0 },
                rotation: 0,
                fill: "#000000"
            }
        ]
    };
}

type SVGSectionConfig = {
    types: string[],
    images: {
        url: string,
        x: { a: number, b: number },
        y: { a: number, b: number },
        scale: { x: number, y: number},
        rotation: number,
        initial?: { x: number }
    }[],
    rects: {
        x: { a: number, b: number },
        y: { a: number, b: number },
        width: { a: number, b: number },
        height: { a: number, b: number },
        rotation: number,
        fill: string,
    }[]
};

export default SVGSection;
