import * as THREE from 'three';
import BaseScene from '../3d/BaseScene';

class DemoScene extends BaseScene {
    cube?: THREE.Mesh;

    init(){
        this.camera.position.z = 5;
        // Create a cube
        const geometry = new THREE.BoxGeometry();
        const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
        this.cube = new THREE.Mesh(geometry, material);
        this.add(this.cube);
    }

    tick(delta: number){
        if (!this.cube) { return; }

        this.cube.rotation.x += 0.01;
        this.cube.rotation.y += 0.01;
    }
}

export default DemoScene;
