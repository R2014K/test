/** 3D point type for config */
export type PointConfig = {
    x: number,
    y: number,
    z: number
};

/** Light source type for config */
export type LightSourceConfig = {
    name: string,
    type: string,
    color: string,
    ground?: string,
    intencity: number,
    position?: PointConfig
};

/** Camera type for config */
export type CameraConfig = {
    fov?: number,
    position: PointConfig,
    target?: PointConfig
};

/** Scene type for config */
export type SceneConfig = {
    modelview?: boolean,
    /** HDRi env map */
    hdri?: string,
    /** Background color of scene */
    background?: string,
    /** Camera config of scene */
    camera: CameraConfig,
    cameraFocusDistance?: number,
    /** URL to environment config */
    environment: string,
    /** URL to house visual config */
    house: string
};

/** Texture type for config */
export type TextureConfig = {
    /** Name of texture */
    name: string,
    /** URL of texture */
    url: string
};

/** Material type for config */
export type MaterialConfig = {
    name: string,
    /** Type of material */
    type: string,

    color?: string,
    /** Map texture name, albedoTexture from BABYLON */
    map?: string,
    bumpMap?: string,
    /** Normal map texture name, bumpTexture from BABYLON */
    normalMap?: string,
    /** Metalness value of material */
    metalness?: number,
    metalnessMap?: string,
    /** Roughness value of material */
    roughness?: number,
    roughnessMap?: string,
    /** Emissive color (#aabbcc) */
    emissive?: string,
    opacity?: number,
    transparent?: boolean,
    shininess?: number
};

export type ModelConfig = {
    name: string,
    url: string,
};

export type ObjectConfig = {
    name: string,
    model: string,

    material?: string,
    position?: PointConfig,
    scale?: PointConfig,
    rotation?: PointConfig,
};

export type MeshConfig = {
    name: string,
    type: string,

    material: string,
    size?: PointConfig,
    position?: PointConfig,
    scale?: PointConfig,
    rotation?: PointConfig,
};

export type ElementsConfig = {
    textures?: TextureConfig[],
    models?: ModelConfig[],
    materials?: MaterialConfig[],
    objects?: ObjectConfig[],
    meshes?: MeshConfig[]
};

/** Environment type for config */
export type EnvironmentConfig = ElementsConfig & {
    /** Light sources in scene */
    lights?: LightSourceConfig[],
    ground: {
        name: string,
        addWidth?: number,
        addDepth?: number
    },
    logo?: {
        model: string,
        position: PointConfig,
        mirrored?: boolean,
        scale?: number
    }
};

export type HouseConfig = ElementsConfig & {
    //column: {
    //    object: string,
    //    initial: PointConfig
    //},
    columns: string[],
    sections: string[]
};

//export type SectionConfig = {
//    object: string,
//    initial: PointConfig,
//    relative?: RelativeConfig,
//    materialScaling?: boolean,
//};

export type WallSectionConfig = ElementsConfig & {
    type: string,
    // frames: string[],
    //sections?: SectionConfig[],
    sections?: PartConfig[],
    customizations?: CustomizationConfig[]
};
export type FrameConfig = ElementsConfig & {
    type: string,
    parts: PartConfig[],
    cuts?: PartConfig[],
    customizations?: CustomizationConfig[]
};
export type PartConfig = {
    object: string,
    relative?: RelativeConfig,
    scaling?: boolean,
    initial?: PointConfig,
    oversize?: PointConfig,
    materialScaling?: boolean,
    // "auto" (default), "union", "subtract"
    csg?: string
};
export type RelativeConfig = {
    x?: RelativeValueConfig,
    y?: RelativeValueConfig,
    z?: RelativeValueConfig
};
export type RelativeValueConfig = {
    a: number,
    b: number
};
export type CustomizationConfig = {
    /** Name of customization */
    name: string,
    /** Name of the object to customize (change material) */
    object: string,
    /** Material name to use */
    material: string
};

// TODO: Customization
export type ColumnConfig = ElementsConfig & {
    type: string,
    parts: PartConfig[]
};
