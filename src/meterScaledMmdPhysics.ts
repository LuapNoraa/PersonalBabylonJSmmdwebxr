import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { MmdPhysics } from "babylon-mmd";

/**
 * Applies MMD root scaling consistently to Havok's translational joint limits.
 *
 * babylon-mmd 1.3.0 already scales rigid-body dimensions and joint pivots by
 * the MMD root mesh's world scale, but does not scale positionMin/positionMax.
 * With a meter-scaled model, leaving those limits in source MMD units makes
 * linear constraints disproportionately large.
 */
export class MeterScaledMmdPhysics extends MmdPhysics {
    public override buildPhysics(
        rootMesh: Parameters<MmdPhysics["buildPhysics"]>[0],
        bones: Parameters<MmdPhysics["buildPhysics"]>[1],
        rigidBodies: Parameters<MmdPhysics["buildPhysics"]>[2],
        joints: Parameters<MmdPhysics["buildPhysics"]>[3],
        logger: Parameters<MmdPhysics["buildPhysics"]>[4],
        physicsOptions: Parameters<MmdPhysics["buildPhysics"]>[5]
    ): ReturnType<MmdPhysics["buildPhysics"]> {
        rootMesh.computeWorldMatrix(true);

        const worldScale = new Vector3();
        rootMesh.getWorldMatrix().decompose(worldScale);

        // Match the scale-factor selection used internally by MmdPhysics 1.3.0.
        let scalingFactor: number;
        if (
            Math.abs(worldScale.x - worldScale.y) < 0.0001 &&
            Math.abs(worldScale.y - worldScale.z) < 0.0001
        ) {
            scalingFactor = Math.abs(worldScale.x - 1) < 0.0001
                ? 1
                : worldScale.x;
        } else {
            scalingFactor = Math.max(worldScale.x, worldScale.y, worldScale.z);
        }

        if (Math.abs(scalingFactor - 1) < 0.0001) {
            return super.buildPhysics(rootMesh, bones, rigidBodies, joints, logger, physicsOptions);
        }

        const scaledJoints = joints.map((joint) => ({
            ...joint,
            positionMin: [
                joint.positionMin[0] * scalingFactor,
                joint.positionMin[1] * scalingFactor,
                joint.positionMin[2] * scalingFactor
            ] as typeof joint.positionMin,
            positionMax: [
                joint.positionMax[0] * scalingFactor,
                joint.positionMax[1] * scalingFactor,
                joint.positionMax[2] * scalingFactor
            ] as typeof joint.positionMax
        }));

        return super.buildPhysics(
            rootMesh,
            bones,
            rigidBodies,
            scaledJoints,
            logger,
            physicsOptions
        );
    }
}
