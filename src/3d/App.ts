import * as THREE from 'three';
import BaseScene from './BaseScene';
import EventEmitter from 'eventemitter3';
import AssetsLoader from './AssetsLoader';

/** Base 3D app based on three.js */
class App extends EventEmitter {
    /** Canvas that are used to render 3D content */
    canvas: HTMLCanvasElement;

    /** Renderer of three.js that are used */
    renderer: THREE.WebGLRenderer;

    // Remove this shit!
    // 3D only for 3D
    /** Second canvas for 2D rendering */
    /** це не трогать*/
    /** от сюда */
    //canvas2D: SVGSVGElement;  // Зміна типу на SVG
    /** до сюда */

    /** Assets loader */
    loader: AssetsLoader = new AssetsLoader(this);

    /** Width of app */
    width: number;

    /** Height of app */
    height: number;

    /** Is rendering enabled */
    _rendering: boolean = false;

    /** Main scene of app */
    scene?: BaseScene;

    _time: number = -1;

    /** Lifetime of app */
    time: number = 0;

    /**
     * Create new 3D app to use
     *
     * @param {HTMLCanvasElement} [canvas] - optional canvas to use for rendering
     */
    constructor(canvas?: HTMLCanvasElement){
        super();

        // Create the 3D canvas
        this.renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true
        });
        //this.renderer.shadowMap.enabled = true;
        this.renderer.toneMapping = THREE.LinearToneMapping;
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.canvas = this.renderer.domElement;

        // Create the SVG container
        //this.canvas2D = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        //this.canvas2D.setAttribute("id", "svgContainer");
        //this.canvas2D.setAttribute("width", `${window.innerWidth}`);  // Set width
        //this.canvas2D.setAttribute("height", `${window.innerHeight}`); // Set height

        // Append the SVG container to the document body
        //document.body.appendChild(this.canvas2D);

        this.width = this.canvas.width;
        this.height = this.canvas.height;
    }

    /**
     * Start application
     */
    start(){
        this.rendering = true;
    }

    /**
     * Set provided scene as main
     *
     * @param {BaseScene} scene - new scene to use
     */
    setScene(scene: BaseScene){
        if (this.scene) {
            this.scene.destroy();
        }

        this.scene = scene;
        this.scene.init(this);
        this.scene.onResize(this.width, this.height);
    }

    /**
     * Resize renderer
     *
     * @param {number} width - width of renderer
     * @param {number} height - height of renderer
     */
    resize(width: number, height: number){
        this.width = width;
        this.height = height;

        this.renderer.setSize(width, height);
        //this.canvas2D.setAttribute("width", `${width}`);  // Resize the SVG container
        //this.canvas2D.setAttribute("height", `${height}`); // Resize the SVG container

        this.scene?.onResize(width, height);
    }

    /**
     * Main ticker function
     */
    tick(){
        // Calculate time and delta

        if (this._time < 0) {
            this._time = window.performance.now();
        }
        const old = this._time;
        this._time = window.performance.now();
        const delta = this._time - old;
        this.time += delta;

        this.scene?.tick(delta);
    }

    /**
     * Is app rendering
     */
    get rendering(){
        return this._rendering;
    }
    /**
     * Set rendering state
     *
     * @fires App#render
     */
    set rendering(value: boolean){
        const old = this._rendering;
        this._rendering = value;

        if (!old && this._rendering) {
            this.animate();
        }

        /**
         * Rendering state change event
         *
         * @event App#render
         * @type boolean - new state of render
         */
        this.emit("render", this._rendering);
    }

    /**
     * Animate function of app
     */
    animate = () => {
        if (this.scene) {
            this.renderer.render(this.scene, this.scene.camera);
        }

        this.tick();

        if (this._rendering) {
            requestAnimationFrame(this.animate);
        } else {
            this._time = -1;
        }
    };
}

export default App;
