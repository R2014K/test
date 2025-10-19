import * as THREE from 'three';

class BaseEnvironment extends THREE.Object3D {
    constructor(){
        super();

        this.createLights();
        // this.createGround();
    }

    createLights(){
        const light1 = new THREE.PointLight(0xffffff, 20);
        light1.position.set(10, 3, 0);

        const light2 = new THREE.PointLight(0xffffff, 20);
        light2.position.set(-10, 3, 0);

        const light3 = new THREE.PointLight(0xffffff, 70);
        light3.position.set(0, 3, 5);

        const light4 = new THREE.PointLight(0xffffff, 70);
        light4.position.set(0, 3, -5);

        this.add(light1, light2, light3, light4);
    }

    createGround(){
        const geom = new THREE.BoxGeometry(1, 0.3, 1);

        const material = new THREE.MeshPhysicalMaterial();
        // material.emissive = new THREE.Color('rgb(0.9, 0.9, 0.5)');
        material.color = new THREE.Color('rgb(90%, 90%, 50%)');
        material.metalness = 0.3;
        material.roughness = 0.65;

        // const ground = new THREE.Mesh(geom, material);
        // this.add(ground);
    }
}

export default BaseEnvironment;
