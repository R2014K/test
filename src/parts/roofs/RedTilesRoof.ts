import AssetsLoader from '../../3d/AssetsLoader';
import { ConfigRoof } from "../ConfigRoof";
import * as THREE from 'three';
import {MathUtils} from "three";
export class RedTilesRoof extends ConfigRoof {
    name: string = "roof";
    roofType: string = "red tiles";

    constructor(loader: AssetsLoader) {
        super(loader);
        this.validChild = [
            "balk_roof",
            "balk_roof_start",
            "balk_roof_end",
            "spantbeen_base",
            "spantbeen_scaled",
            "spantbeen_end",
            "tile_ridge_beam",
            "tile_rafter_base",
            "tile_rafter_end",
            "tile_rafter_scaled",
            "tiled_roof_wood_deck",
            "roof_tile_end",
            "roof_tile_start",
            "roof_tile_base",
            "tile_ridge_end",
            "tile_ridge_start",
            "tile_ridge_base",
            "tile_roof_side_base",
            "tile_roof_side_end",
            "tile_roof_side_scaled"
        ]
    }

    initGeometries() {
        super.initGeometries();
        if (!this.house){
            return
        }
        const firstModel = this.loader.models.get('model') as any;
        if (!firstModel) {
            return;
        }

        const houseWidth = this.house.width / 1000;
        const houseDepth = this.house.depth / 1000;
        const houseHeight = this.house.height / 1000;
        const houseColumnSize = this.house.column_size / 1000;
        const houseFrontCount = this.house.frontCount;
        this.updateSpantbeenPositions(houseDepth);
        firstModel.scene.traverse((child: any) => {
            if (child.name === "tile_roof_side_end") {
                child.visible = false;
                // child.position.z = -houseDepth / 2 + 0.096;

                //child.position.z = -houseDepth / 2 + 0.0978;
                //child.position.y = (houseDepth / 2 - 0.326) * Math.tan(40 * Math.PI / 0.180) + 0.123;
                const clonedBeam = child.clone();
                clonedBeam.visible = true;
                clonedBeam.position.x = -0.2;
                clonedBeam.position.z = -houseDepth / 2 + 0.0975;
                clonedBeam.position.y = (houseDepth / 2 - 0.326) * Math.tan(40 * Math.PI / 0.180) + 0.17;

                const mirroredBeam = child.clone();
                mirroredBeam.position.x = -0.2 ;
                mirroredBeam.position.y = (houseDepth / 2 - 0.326) * Math.tan(40 * Math.PI / 0.180) + 0.17;
                mirroredBeam.position.z = -houseDepth / 2 - 0.0975;

                mirroredBeam.scale.z = -1;
                mirroredBeam.visible = true;

                const mirroredBeamCloneLeft = child.clone();
                mirroredBeamCloneLeft.position.y = (houseDepth / 2 - 0.326) * Math.tan(40 * Math.PI / 0.180) + 0.17;
                mirroredBeamCloneLeft.position.z = -houseDepth / 2 - 0.0975;
                mirroredBeamCloneLeft.position.x =  houseWidth  + 0.2;
                mirroredBeamCloneLeft.scale.x = -1;
                mirroredBeamCloneLeft.scale.z = -1;

                mirroredBeamCloneLeft.visible = true;

                const mirroredBeamCloneRight = child.clone();
                mirroredBeamCloneRight.position.y = (houseDepth / 2 - 0.326) * Math.tan(40 * Math.PI / 0.180) + 0.17;
                mirroredBeamCloneRight.position.z = -houseDepth / 2 + 0.0975;
                mirroredBeamCloneRight.position.x =  houseWidth  + 0.2; //TUT
                mirroredBeamCloneRight.scale.x = -1;
                // child.scale.x = (houseWidth * 1) / 0.8 + 0.485;
                mirroredBeamCloneRight.scale.z = 1;

                mirroredBeamCloneRight.visible = true;
                this.add(clonedBeam);
                this.add(mirroredBeam);
                this.add(mirroredBeamCloneLeft);
                this.add(mirroredBeamCloneRight);
            }

            if (child.name === "tile_roof_side_scaled") {
                child.visible = false;
                child.position.z = -houseDepth / 2 + 0.096;
                // child.position.z =  -0.3235;
                // child.scale.z = (houseDepth / 2 - 0.12) / Math.cos(40 * Math.PI / 0.180) - 0.3934;
                const clonedBeam = child.clone();
                clonedBeam.visible = true;
                clonedBeam.position.x = -0.2;
                clonedBeam.position.y = 0.25;
                clonedBeam.position.z = -0.3235;
                clonedBeam.scale.z = (houseDepth / 2 - 0.12) / Math.cos(40 * Math.PI / 0.180) - 0.39;
                clonedBeam.rotation.x = 2 * Math.PI / 9;

                const mirroredBeam = child.clone();
                mirroredBeam.position.x = -0.2 ;
                mirroredBeam.position.z = -houseDepth  + 0.3235;
                mirroredBeam.position.y = 0.25;
                mirroredBeam.scale.z = -(houseDepth / 2 - 0.12) / Math.cos(40 * Math.PI / 0.180) + 0.39;
                mirroredBeam.rotation.x = -2 * Math.PI / 9;
                mirroredBeam.visible = true;

                clonedBeam.scale.z = (houseDepth / 2 - 0.12) / Math.cos(40 * Math.PI / 0.180) - 0.39;
                clonedBeam.rotation.x = 2 * Math.PI / 9;
                const mirroredBeamCloneLeft = child.clone();
                mirroredBeamCloneLeft.position.y = 0.25;
                mirroredBeamCloneLeft.position.z = -houseDepth  + 0.3235 ;
                mirroredBeamCloneLeft.position.x =  houseWidth  + 0.2;
                mirroredBeamCloneLeft.scale.x = -1;
                mirroredBeamCloneLeft.scale.z = -(houseDepth / 2 - 0.12) / Math.cos(40 * Math.PI / 0.180) + 0.39;
                mirroredBeamCloneLeft.rotation.x = -2 * Math.PI / 9;
                mirroredBeamCloneLeft.visible = true;

                const mirroredBeamCloneRight = child.clone();
                mirroredBeamCloneRight.position.y =  0.25;
                mirroredBeamCloneRight.position.x =  houseWidth  + 0.2;
                mirroredBeamCloneRight.position.z = -0.3235;
                mirroredBeamCloneRight.scale.x = -1;
                mirroredBeamCloneRight.scale.z = (houseDepth / 2 - 0.12) / Math.cos(40 * Math.PI / 0.180) - 0.39;
                mirroredBeamCloneRight.rotation.x = 2 * Math.PI / 9;
                mirroredBeamCloneRight.visible = true;
                this.add(clonedBeam);
                this.add(mirroredBeam);
                this.add(mirroredBeamCloneLeft);
                this.add(mirroredBeamCloneRight);
            }

            if (child.name === "tile_roof_side_base") {
                child.position.z = 0;
                child.visible = false;
                const clonedBeam = child.clone();
                clonedBeam.visible = true;
                clonedBeam.position.x = -0.2;
                clonedBeam.position.y = 0.2466;

                const mirroredBeam = child.clone();
                mirroredBeam.position.y = 0.2466;
                mirroredBeam.position.z = -houseDepth ;
                mirroredBeam.position.x = -0.2 ;
                mirroredBeam.scale.z = -1;
                mirroredBeam.visible = true;

                const mirroredBeamCloneLeft = child.clone();
                mirroredBeamCloneLeft.position.y = 0.2466;
                mirroredBeamCloneLeft.position.z = -houseDepth ;
                mirroredBeamCloneLeft.position.x =  houseWidth  + 0.2  ;
                mirroredBeamCloneLeft.scale.x = -1;
                mirroredBeamCloneLeft.scale.z = -1;

                mirroredBeamCloneLeft.visible = true;

                const mirroredBeamCloneRight = child.clone();
                mirroredBeamCloneRight.position.y = 0.2466;
                mirroredBeamCloneRight.position.x =  houseWidth  + 0.2;
                mirroredBeamCloneRight.scale.x = -1;
                mirroredBeamCloneRight.scale.z = 1;

                mirroredBeamCloneRight.visible = true;
                this.add(clonedBeam);
                this.add(mirroredBeam);
                this.add(mirroredBeamCloneLeft);
                this.add(mirroredBeamCloneRight);
            }

            if (child.name === "tile_ridge_base") {
                const roofSlopeAngle = 40 * Math.PI / 180;
                const roofHeight = (houseDepth / 2) * Math.tan(roofSlopeAngle);
                const roofTileRedMaterial = new THREE.MeshStandardMaterial({
                    color: 0x8C3B34,
                    metalness: 0.5
                });

                const n = Math.round((houseWidth - 0.224) / 0.207);
                const roofTileStepX = (houseWidth - 0.224) / n;

                for (let j = 0; j <= n; j++) {
                    const tileClone = child.clone();
                    tileClone.material = roofTileRedMaterial;
                    tileClone.position.x = j * roofTileStepX - 0.03;
                    tileClone.position.z = -(houseDepth / 2);
                    tileClone.position.y = roofHeight + 0.2288;
                    this.add(tileClone);
                }
                child.visible = false;
            }

            if (child.name === "tile_ridge_start") {

                const tile_ridge_start_clone = child.clone();
                const roofSlopeAngle = 40 * Math.PI / 180;
                const roofHeight = (houseDepth / 2) * Math.tan(roofSlopeAngle);
                const roofTileRedMaterial = new THREE.MeshStandardMaterial({
                    color: 0x8C3B34,
                    metalness: 0.5
                });
                tile_ridge_start_clone.material = roofTileRedMaterial;
                tile_ridge_start_clone.position.x = -0.261;
                tile_ridge_start_clone.position.z = -(houseDepth / 2);
                tile_ridge_start_clone.position.y = roofHeight + 0.2288;
                this.add(tile_ridge_start_clone)
                child.visible = false;
            }

            if (child.name === "tile_ridge_end") {

                const tile_ridge_end_clone = child.clone();
                const roofSlopeAngle = 40 * Math.PI / 180;
                const roofHeight = (houseDepth / 2) * Math.tan(roofSlopeAngle);
                const roofTileRedMaterial = new THREE.MeshStandardMaterial({
                    color: 0x8C3B34,
                    metalness: 0.5
                });
                tile_ridge_end_clone.material = roofTileRedMaterial;
                tile_ridge_end_clone.position.x = houseWidth + 0.01;
                tile_ridge_end_clone.position.z = -(houseDepth / 2);
                tile_ridge_end_clone.position.y = roofHeight + 0.2288;
                this.add(tile_ridge_end_clone)
                child.visible = false;
            }

            if (child.name === "roof_tile_start") {
                const roofTileRedMaterial = new THREE.MeshStandardMaterial({
                    color: 0x8C3B34,
                    metalness: 0.5
                });
                let roofTileStep = 0.307;
                let slope = (houseDepth / 2) / Math.cos(2 * Math.PI / 9);
                let tilesCount = Math.round( slope / roofTileStep);

                let actualStep = slope / tilesCount;
                let actualScale = actualStep / roofTileStep;

                let actualStepY = Math.sin(2 * Math.PI / 9) * actualStep;
                let actualStepZ = Math.cos(2 * Math.PI / 9) * actualStep;

                for (let i = 0; i < tilesCount; i++) {
                    const roofTileClone = child.clone();
                    roofTileClone.material = roofTileRedMaterial;
                    roofTileClone.position.x = 0;
                    roofTileClone.position.y = 0.2 + actualStepY * i + Math.sin(MathUtils.degToRad(50)) * 0.02 - 0.058 * Math.sin(2 * Math.PI / 9);
                    roofTileClone.position.z = -actualStepZ * i + Math.cos(MathUtils.degToRad(50)) * 0.02 + 0.058 * Math.cos(2 * Math.PI / 9);

                    roofTileClone.scale.y = actualScale;
                    roofTileClone.scale.z = actualScale;

                    roofTileClone.rotation.x = 2 * Math.PI / 9;
                    this.add(roofTileClone);

                    const roofTileCloneMirrored = child.clone();
                    roofTileCloneMirrored.material = roofTileRedMaterial;
                    roofTileCloneMirrored.position.x = houseWidth;
                    roofTileCloneMirrored.position.y = 0.2 + actualStepY * i + Math.sin(MathUtils.degToRad(50)) * 0.02 - 0.058 * Math.sin(2 * Math.PI / 9);
                    roofTileCloneMirrored.position.z = actualStepZ * i + Math.cos(MathUtils.degToRad(50)) * 0.02 + 0.058 * Math.cos(2 * Math.PI / 9) - houseDepth - 0.1;

                    roofTileCloneMirrored.scale.y = actualScale;
                    roofTileCloneMirrored.scale.z = actualScale;

                    roofTileCloneMirrored.rotation.x = -2 * Math.PI / 9;

                    roofTileCloneMirrored.rotation.y =  Math.PI ;
                    this.add(roofTileCloneMirrored);
                }
                child.visible = false;
            }

            if (child.name === "roof_tile_end") {
                const roofTileRedMaterial = new THREE.MeshStandardMaterial({
                    color: 0x8C3B34,
                    metalness: 0.5
                });
                let roofTileStep = 0.307;
                let slope = (houseDepth / 2) / Math.cos(2 * Math.PI / 9);
                let tilesCount = Math.round( slope / roofTileStep);

                let actualStep = slope / tilesCount;
                let actualScale = actualStep / roofTileStep;

                let actualStepY = Math.sin(2 * Math.PI / 9) * actualStep;
                let actualStepZ = Math.cos(2 * Math.PI / 9) * actualStep;

                for (let i = 0; i < tilesCount; i++) {
                    const roofTileClone = child.clone();

                    roofTileClone.material = roofTileRedMaterial;
                    roofTileClone.position.x = houseWidth;
                    roofTileClone.position.y = 0.2 + actualStepY * i + Math.sin(MathUtils.degToRad(50)) * 0.02 - 0.058 * Math.sin(2 * Math.PI / 9);
                    roofTileClone.position.z = -actualStepZ * i + Math.cos(MathUtils.degToRad(50)) * 0.02 + 0.058 * Math.cos(2 * Math.PI / 9);

                    roofTileClone.scale.y = actualScale;
                    roofTileClone.scale.z = actualScale;

                    roofTileClone.rotation.x = 2 * Math.PI / 9;
                    this.add(roofTileClone);

                    const roofTileCloneMirrored = child.clone();
                    roofTileCloneMirrored.material = roofTileRedMaterial;
                    roofTileCloneMirrored.position.x = 0;
                    roofTileCloneMirrored.position.y = 0.2 + actualStepY * i + Math.sin(MathUtils.degToRad(50)) * 0.02 - 0.058 * Math.sin(2 * Math.PI / 9);
                    roofTileCloneMirrored.position.z = actualStepZ * i + Math.cos(MathUtils.degToRad(50)) * 0.02 + 0.058 * Math.cos(2 * Math.PI / 9) - houseDepth - 0.1;

                    roofTileCloneMirrored.scale.y = actualScale;
                    roofTileCloneMirrored.scale.z = actualScale;

                    roofTileCloneMirrored.rotation.x = -2 * Math.PI / 9;

                    roofTileCloneMirrored.rotation.y =  Math.PI ;
                    this.add(roofTileCloneMirrored);
                }
                child.visible = false;
            }

            if (child.name === "roof_tile_base") {
               const roofTileRedMaterial = new THREE.MeshStandardMaterial({
                    color: 0x8C3B34,
                    metalness: 0.5
                });
                let roofTileStep = 0.307;

                let n = Math.round((houseWidth - 0.224) / 0.207);
                let roofTileStepX = (houseWidth - 0.224) / n;

                let slope = (houseDepth / 2) / Math.cos(2 * Math.PI / 9);
                let tilesCountZ = Math.round(slope / roofTileStep);

                let actualStep = slope / tilesCountZ;
                let actualScale = actualStep / roofTileStep;

                let actualStepY = Math.sin(2 * Math.PI / 9) * actualStep;
                let actualStepZ = Math.cos(2 * Math.PI / 9) * actualStep;

                for (let i = 0; i < tilesCountZ; i++) {
                    for (let j = 0; j < n + 1; j++) {
                        const roofTileClone = child.clone();
                        roofTileClone.material = roofTileRedMaterial;
                        roofTileClone.position.y = 0.2 + actualStepY * i + Math.sin(MathUtils.degToRad(50)) * 0.02 - 0.058 * Math.sin(2 * Math.PI / 9);
                        roofTileClone.position.z = -actualStepZ * i + Math.cos(MathUtils.degToRad(50)) * 0.02 + 0.058 * Math.cos(2 * Math.PI / 9);

                        roofTileClone.position.x = j * (roofTileStepX) + 0.015;

                        roofTileClone.scale.y = actualScale;
                        roofTileClone.scale.z = actualScale;

                        roofTileClone.rotation.x = 2 * Math.PI / 9;
                        this.add(roofTileClone);

                        const roofTileCloneMirrored = child.clone();
                        roofTileCloneMirrored.material = roofTileRedMaterial;
                        roofTileCloneMirrored.position.y = 0.2 + actualStepY * i + Math.sin(MathUtils.degToRad(50)) * 0.02 - 0.058 * Math.sin(2 * Math.PI / 9);
                        roofTileCloneMirrored.position.z = actualStepZ * i + Math.cos(MathUtils.degToRad(50)) * 0.02 + 0.058 * Math.cos(2 * Math.PI / 9) - houseDepth - 0.1;

                        roofTileCloneMirrored.position.x = j * (roofTileStepX) + 0.2;

                        roofTileCloneMirrored.scale.y = actualScale;
                        roofTileCloneMirrored.scale.z = actualScale;

                        roofTileCloneMirrored.rotation.x = -2 * Math.PI / 9;

                        roofTileCloneMirrored.rotation.y =  Math.PI ;
                        this.add(roofTileCloneMirrored);
                    }
                }
                child.visible = false;
            }

            if (child.name === "tile_rafter_base") {
                child.position.z = 0;
                child.position.y = 0.2;
                child.position.x = -0.2;

                const mirroredBeam = child.clone();
                mirroredBeam.position.z = -houseDepth;
                mirroredBeam.position.y = 0.2;
                mirroredBeam.position.x = -0.125;
                mirroredBeam.rotation.y = Math.PI;
                this.add(mirroredBeam);

                const mirroredBeamZ = child.clone();
                mirroredBeamZ.position.z = -houseDepth;
                mirroredBeamZ.position.y = 0.2;
                mirroredBeamZ.position.x = houseWidth + 0.2;
                mirroredBeamZ.rotation.y = Math.PI;
                this.add(mirroredBeamZ);

                const mirroredBeamZtop = child.clone();
                mirroredBeamZtop.position.z = 0;
                mirroredBeamZtop.position.y = 0.2;
                mirroredBeamZtop.position.x = houseWidth + 0.125;
                this.add(mirroredBeamZtop);

                const distanceBetweenEdges = houseWidth - houseColumnSize;

                let positionX0 = 0.2;
                let positionX1 = distanceBetweenEdges / houseFrontCount;
                let rafterSpace = positionX1 - positionX0;
                for (let section = 0; section < houseFrontCount; section++) {
                    let sectionStartX = section * positionX1 + positionX0;
                    let rafterCount = Math.ceil(rafterSpace / 0.6);
                    let distanceBetween = rafterSpace / rafterCount;
                    sectionStartX += distanceBetween / 2;

                    for (let i = 0; i < rafterCount; i++) {
                        // Основна балка
                        const clonedBeam = child.clone();
                        clonedBeam.position.x = sectionStartX + distanceBetween * i - 0.075 / 2;
                        clonedBeam.position.z = 0;
                        clonedBeam.position.y = 0.2;
                        this.add(clonedBeam);

                        // Дзеркальна балка
                        const mirroredBeam = child.clone();
                        mirroredBeam.position.x = (sectionStartX + distanceBetween * i - 0.075 / 2) + 0.075; // Дзеркалимо по осі X
                        mirroredBeam.position.z = -houseDepth;
                        mirroredBeam.position.y = 0.2;
                        mirroredBeam.rotation.y = Math.PI;
                        this.add(mirroredBeam);
                    }
                }
            }


            if (child.name === "tile_rafter_end") {
                // child.position.z = -houseDepth / 2 + 0.0978;
                // child.position.y = (houseDepth / 2 - 0.326) * Math.tan(40 * Math.PI / 0.180) + 0.123;
                child.position.z = -houseDepth / 2 + 0.0978;
                child.position.y = (houseDepth / 2 - 0.326) * Math.tan(40 * Math.PI / 0.180) + 0.123;
                child.position.x = -0.2;

                const mirroredBeam = child.clone();
                mirroredBeam.position.z = -houseDepth / 2 - 0.0978;
                mirroredBeam.position.y = (houseDepth / 2 - 0.326) * Math.tan(40 * Math.PI / 0.180) + 0.123;
                mirroredBeam.position.x = -0.125;
                mirroredBeam.rotation.y = Math.PI;
                this.add(mirroredBeam);

                const mirroredBeamZ = child.clone();
                mirroredBeamZ.position.z = -houseDepth / 2 - 0.0978;
                mirroredBeamZ.position.y = (houseDepth / 2 - 0.326) * Math.tan(40 * Math.PI / 0.180) + 0.123;
                mirroredBeamZ.position.x = houseWidth + 0.2;
                mirroredBeamZ.rotation.y = Math.PI;
                this.add(mirroredBeamZ);

                const mirroredBeamZtop = child.clone();
                mirroredBeamZtop.position.z = -houseDepth / 2 + 0.0978;
                mirroredBeamZtop.position.y = (houseDepth / 2 - 0.326) * Math.tan(40 * Math.PI / 0.180) + 0.123;
                mirroredBeamZtop.position.x = houseWidth + 0.125;
                this.add(mirroredBeamZtop);

                const distanceBetweenEdges = houseWidth - houseColumnSize;

                let positionX0 = 0.2;
                let positionX1 = distanceBetweenEdges / houseFrontCount;
                let rafterSpace = positionX1 - positionX0;
                for (let section = 0; section < houseFrontCount; section++) {
                    let sectionStartX = section * positionX1 + positionX0;
                    let rafterCount = Math.ceil(rafterSpace / 0.6);
                    let distanceBetween = rafterSpace / rafterCount;
                    sectionStartX += distanceBetween / 2;

                    for (let i = 0; i < rafterCount; i++) {
                        // Основна балка
                        const clonedBeam = child.clone();
                        clonedBeam.position.x = sectionStartX + distanceBetween * i - 0.075 / 2;
                        clonedBeam.position.z = -houseDepth / 2 + 0.0978;
                        clonedBeam.position.y = (houseDepth / 2 - 0.326) * Math.tan(40 * Math.PI / 0.180) + 0.123;
                        this.add(clonedBeam);

                        // Дзеркальна балка
                        const mirroredBeam = child.clone();
                        mirroredBeam.position.x = (sectionStartX + distanceBetween * i - 0.075 / 2) + 0.075; // Дзеркалимо по осі X
                        mirroredBeam.position.z = -houseDepth / 2 - 0.0978;
                        mirroredBeam.position.y = (houseDepth / 2 - 0.326) * Math.tan(40 * Math.PI / 0.180) + 0.123;
                        mirroredBeam.rotation.y = Math.PI;
                        this.add(mirroredBeam);
                    }
                }
            }

            if (child.name === "tile_rafter_scaled") {
                //child.position.z =  -0.3235;
                //child.scale.z = (houseDepth / 2 - 0.12) / Math.cos(40 * Math.PI / 0.180) - 0.3934;
                child.position.z = -houseDepth / 2 - 0.0974;
                child.position.y = (houseDepth / 2 - 0.326) * Math.tan(40 * Math.PI / 0.180) + 0.123;
                child.position.x = -0.2;
                child.scale.z = (houseDepth / 2 - 0.1215) / Math.cos(40 * Math.PI / 0.180) - 0.3900;
                child.rotation.x = -2 * Math.PI / 9;

                const mirroredBeam = child.clone();
                mirroredBeam.position.z = -houseDepth / 2 + 0.0974;
                mirroredBeam.position.y = (houseDepth / 2 - 0.325) * Math.tan(40 * Math.PI / 0.180) + 0.123;
                mirroredBeam.position.x = -0.125;
                mirroredBeam.rotation.y = Math.PI;
                mirroredBeam.scale.z = (houseDepth / 2 - 0.1215) / Math.cos(40 * Math.PI / 0.180) - 0.3900;
                mirroredBeam.rotation.x = 2 * Math.PI / 9;
                this.add(mirroredBeam);

                const mirroredBeamZ = child.clone();
                mirroredBeamZ.position.z = -houseDepth / 2 + 0.0974;
                mirroredBeamZ.position.y = (houseDepth / 2 - 0.325) * Math.tan(40 * Math.PI / 0.180) + 0.123;
                mirroredBeamZ.position.x = houseWidth + 0.2;
                mirroredBeamZ.scale.z = (houseDepth / 2 - 0.1215) / Math.cos(40 * Math.PI / 0.180) - 0.3900;
                mirroredBeamZ.rotation.x = 2 * Math.PI / 9;
                mirroredBeamZ.rotation.y = Math.PI;
                this.add(mirroredBeamZ);

                const mirroredBeamZtop = child.clone();
                mirroredBeamZtop.position.z = -houseDepth / 2 - 0.0974;
                mirroredBeamZtop.position.y = (houseDepth / 2 - 0.326) * Math.tan(40 * Math.PI / 0.180) + 0.123;
                mirroredBeamZtop.position.x = houseWidth + 0.125;
                this.add(mirroredBeamZtop);

                const distanceBetweenEdges = houseWidth - houseColumnSize;

                let positionX0 = 0.2;
                let positionX1 = distanceBetweenEdges / houseFrontCount;
                let rafterSpace = positionX1 - positionX0;
                for (let section = 0; section < houseFrontCount; section++) {
                    let sectionStartX = section * positionX1 + positionX0;
                    let rafterCount = Math.ceil(rafterSpace / 0.6);
                    let distanceBetween = rafterSpace / rafterCount;
                    sectionStartX += distanceBetween / 2;

                    for (let i = 0; i < rafterCount; i++) {
                        // Основна балка
                        const clonedBeam = child.clone();
                        clonedBeam.position.x = sectionStartX + distanceBetween * i - 0.075 / 2;
                        clonedBeam.position.z = -houseDepth / 2 - 0.0974;
                        clonedBeam.position.y = (houseDepth / 2 - 0.326) * Math.tan(40 * Math.PI / 0.180) + 0.123;
                        this.add(clonedBeam);

                        // Дзеркальна балка
                        const mirroredBeam = child.clone();
                        mirroredBeam.position.x = (sectionStartX + distanceBetween * i - 0.075 / 2) + 0.075; // Дзеркалимо по осі X
                        mirroredBeam.position.z =  -houseDepth / 2 + 0.0974;
                        mirroredBeam.position.y = (houseDepth / 2 - 0.325) * Math.tan(40 * Math.PI / 0.180) + 0.123;
                        mirroredBeam.rotation.y = Math.PI;
                        mirroredBeam.scale.z = (houseDepth / 2 - 0.1215) / Math.cos(40 * Math.PI / 0.180) - 0.3900;
                        mirroredBeam.rotation.x = 2 * Math.PI / 9;
                        this.add(mirroredBeam);
                    }
                }
            }

            if (child.name === "tiled_roof_wood_deck") {
                const initialY = (houseDepth / 2 - 0.12) * Math.tan(40 * Math.PI / 180) - 0.285 * Math.sin(40 * Math.PI / 180) + 0.3;
                const initialZ = -(houseDepth / 2) + 0.285 * Math.cos(40 * Math.PI / 180);
                const commonScaleX = houseWidth + 0.4;

                const c1 = (houseDepth / 2 + 0.47 - 0.12) / Math.cos(40 * Math.PI / 180) - 0.285;
                const wood_deckQNT = Math.ceil(c1 / 0.175);
                const step = c1 / wood_deckQNT;

                child.rotation.x = 2 * Math.PI / 9;

                const predefinedOffsets = [
                    { offsetX: 0.1, offsetY: 0.2 },
                    { offsetX: 0.3, offsetY: 0.4 },
                    { offsetX: 0.5, offsetY: 0.6 },
                    { offsetX: 0.9, offsetY: 0.1 },
                    { offsetX: 0.4, offsetY: 0.4 },
                    { offsetX: 0.3, offsetY: 0.7 },
                    { offsetX: 0.2, offsetY: 0.3 },
                    { offsetX: 0.7, offsetY: 0.9 },
                    { offsetX: 0.1, offsetY: 0.2 },
                    { offsetX: 0.2, offsetY: 0.3 }
                ];

                for (let i = 1; i < wood_deckQNT; i++) {
                    const wood_deck = new THREE.Mesh(child.geometry.clone(), child.material);
                    wood_deck.rotation.x = 2 * Math.PI / 9;

                    const { offsetX, offsetY } = predefinedOffsets[i % predefinedOffsets.length];

                    const uvAttribute = wood_deck.geometry.getAttribute("uv");
                    for (let j = 0; j < uvAttribute.count; j++) {
                        const u = uvAttribute.getX(j) + offsetX;
                        const v = uvAttribute.getY(j) + offsetY;
                        uvAttribute.setXY(j, u, v);
                    }

                    wood_deck.position.set(
                        -0.2,
                        initialY - i * step * Math.sin(40 * Math.PI / 180) + 0.182,
                        initialZ + i * step * Math.cos(40 * Math.PI / 180) - 0.2168
                    );

                    wood_deck.scale.x = commonScaleX;
                    this.add(wood_deck);

                    const wood_deck_mirrored = new THREE.Mesh(child.geometry.clone(), child.material);
                    wood_deck_mirrored.rotation.x = -2 * Math.PI / 9;
                    wood_deck_mirrored.rotation.y = Math.PI;

                    const { offsetX: offsetX_mirrored, offsetY: offsetY_mirrored } = predefinedOffsets[i % predefinedOffsets.length];

                    const uvAttribute_mirrored = wood_deck_mirrored.geometry.getAttribute("uv");
                    for (let j = 0; j < uvAttribute.count; j++) {
                        const u = uvAttribute.getX(j) + offsetX_mirrored;
                        const v = uvAttribute.getY(j) + offsetY_mirrored;
                        uvAttribute_mirrored.setXY(j, u, v);
                    }

                    wood_deck_mirrored.position.set(
                        houseWidth + 0.2,
                        initialY - i * step * Math.sin(40 * Math.PI / 180) + 0.182,
                        initialZ -  i * step * Math.cos(40 * Math.PI / 180) - 0.2168
                    );

                    wood_deck_mirrored.scale.x = commonScaleX;
                    this.add(wood_deck_mirrored);
                }
                child.visible = false;
            }

            if (child.name === "tile_ridge_beam") {

                const roofSlopeAngle = 40 * Math.PI / 180;
                const roofHeight = (houseDepth / 2) * Math.tan(roofSlopeAngle);

                child.position.x = -0.2;
                child.position.z = -(houseDepth / 2);
                child.position.y = roofHeight - 0.083;
                child.scale.x = houseWidth + 0.4;
            }
        });

    }
    updateSpantbeenPositions(houseDepth: number) {
        this.traverse((child: any) => {
            if (child.name === "spantbeen_base_mirrored") {
                child.position.z = -houseDepth ;
            }
            if (child.name === "spantbeen_scaled_mirrored") {
                child.position.z = -houseDepth  + 0.3235 ;
                child.scale.z = (houseDepth / 2 - 0.12) / Math.cos(40 * Math.PI / 0.180) - 0.3934;
            }
            if (child.name === "spantbeen_end_mirrored") {
                child.position.z = -houseDepth / 2 - 0.0978;
                child.position.y = (houseDepth / 2 - 0.326) * Math.tan(40 * Math.PI / 0.180) + 0.123;
            }


            if (child.name === "spantbeen_scaled") {
                child.position.z =  -0.3235;
                child.scale.z = (houseDepth / 2 - 0.12) / Math.cos(40 * Math.PI / 0.180) - 0.3934;
            }
            if (child.name === "spantbeen_base") {
                child.position.z = 0;
            }
            if (child.name === "spantbeen_end") {
                child.position.z = -houseDepth / 2 + 0.0978;
                child.position.y = (houseDepth / 2 - 0.326) * Math.tan(40 * Math.PI / 0.180) + 0.123;
            }
        });
    }
}

