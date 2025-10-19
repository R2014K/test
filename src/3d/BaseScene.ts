import * as THREE from 'three';
import App from './App';
import EventEmitter from 'eventemitter3';

/**
 * Abstract base class for scene that will be used in App
 */
abstract class BaseScene extends THREE.Scene {

    /**
     * Event emitter of scene
     */
    emitter: EventEmitter = new EventEmitter();
    emit = this.emitter.emit.bind(this.emitter);
    on = this.emitter.on.bind(this.emitter);
    once = this.emitter.once.bind(this.emitter);
    off = this.emitter.off.bind(this.emitter);

    /** Camera of the scene */
    camera: THREE.Camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);

    /**
     * Function to init scene
     *
     * @param {App} app - App where scene is called
     */
    abstract init(app: App): void;

    /**
     * Destroy scene and its children
     */
    destroy(){
        this.emitter.removeAllListeners();

        // Traverse the scene and dispose of all objects
        this.traverse((object) => {
            if (object instanceof THREE.Mesh) {
                object.geometry.dispose();
                if (Array.isArray(object.material)) {
                    object.material.forEach((material) => material.dispose());
                } else {
                object.material.dispose();
            }
            }
        });

        // Remove all children from the scene
        while (this.children.length > 0) {
            this.remove(this.children[0]);
        }
    }

    /**
     * Resize function callback
     * Called every time, when app resizes
     */
    onResize(width: number, height: number){
        const perspectiveCamera = this.camera as THREE.PerspectiveCamera;
        if (perspectiveCamera.isPerspectiveCamera) {
            perspectiveCamera.aspect = width / height;
            perspectiveCamera.updateProjectionMatrix();
        }
    }

    /**
     * Ticker function for scene
     *
     * @param {number} delta - delta time between frames
     */
    tick(delta: number){}
}

export default BaseScene;
