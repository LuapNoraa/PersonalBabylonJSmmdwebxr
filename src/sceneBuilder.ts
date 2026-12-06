// for use loading screen, we need to import following module.
import "@babylonjs/core/Loading/loadingScreen";
// for use WebXR we need to import following two modules.
import "@babylonjs/core/Helpers/sceneHelpers";
// Register scene.enablePhysics() and scene.getPhysicsEngine() for modular imports.
import "@babylonjs/core/Physics/joinedPhysicsEngineComponent";
import "@babylonjs/core/Materials/Node/Blocks";
// WebGPU-backed WebXR requires the WebXR Layers feature to be registered.
// Register Babylon's complete WebXR feature-module set so the runtime panel
// can test each module individually. Native session capabilities remain optional.
import "@babylonjs/core/XR/features/WebXRAnchorSystem.js";
import "@babylonjs/core/XR/features/WebXRBackgroundRemover.js";
import "@babylonjs/core/XR/features/WebXRDepthSensing.js";
import "@babylonjs/core/XR/features/WebXRDOMOverlay.js";
import "@babylonjs/core/XR/features/WebXREyeTracking.js";
import "@babylonjs/core/XR/features/WebXRFeaturePointSystem.js";
import "@babylonjs/core/XR/features/WebXRHandTracking.js";
import "@babylonjs/core/XR/features/WebXRHitTest.js";
import "@babylonjs/core/XR/features/WebXRImageTracking.js";
import "@babylonjs/core/XR/features/WebXRLayers.js";
import "@babylonjs/core/XR/features/WebXRLightEstimation.js";
import "@babylonjs/core/XR/features/WebXRMeshDetector.js";
import "@babylonjs/core/XR/features/WebXRControllerMovement.js";
import "@babylonjs/core/XR/features/WebXRNearInteraction.js";
import "@babylonjs/core/XR/features/WebXRControllerPhysics.js";
import "@babylonjs/core/XR/features/WebXRPlaneDetector.js";
import "@babylonjs/core/XR/features/WebXRControllerPointerSelection.js";
import "@babylonjs/core/XR/features/WebXRRawCameraAccess.js";
import "@babylonjs/core/XR/features/WebXRSpaceWarp.js";
import "@babylonjs/core/XR/features/WebXRControllerTeleportation.js";
import "@babylonjs/core/XR/features/WebXRWalkingLocomotion.js";
import "@babylonjs/core/XR/features/WebXRBodyTracking.js";
import "@babylonjs/core/XR/features/WebXRTrackedSources.js";
// if your model has .tga texture, uncomment following line.
// import "@babylonjs/core/Materials/Textures/Loaders/tgaTextureLoader";
// for load .bpmx file, we need to import following module.
import "babylon-mmd/esm/Loader/Optimized/bpmxLoader";
// Register all supported MMD model formats for the model library.
import "babylon-mmd/esm/Loader/pmxLoader";
import "babylon-mmd/esm/Loader/pmdLoader";
// for play `MmdAnimation` we need to import following two modules.
import "babylon-mmd/esm/Runtime/Animation/mmdRuntimeCameraAnimation";
import "babylon-mmd/esm/Runtime/Animation/mmdRuntimeModelAnimation";
import "@babylonjs/loaders";
import "babylon-mmd/esm/Loader/mmdModelLoader";

import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import type { AbstractEngine } from "@babylonjs/core/Engines/abstractEngine";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { LoadAssetContainerAsync } from "@babylonjs/core/Loading/sceneLoader";
import type { AssetContainer } from "@babylonjs/core/assetContainer";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { Quaternion, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { PhysicsMotionType } from "@babylonjs/core/Physics/v2/IPhysicsEnginePlugin";
import { HavokPlugin } from "@babylonjs/core/Physics/v2/Plugins/havokPlugin";
import { PhysicsBody } from "@babylonjs/core/Physics/v2/physicsBody";
import { PhysicsShapeSphere } from "@babylonjs/core/Physics/v2/physicsShape";
import { RegisterColorCurves } from "@babylonjs/core/pure";
import { Scene } from "@babylonjs/core/scene";
import { WebXRFeatureName, WebXRFeaturesManager } from "@babylonjs/core/XR/webXRFeaturesManager";
import type { IWebXRFeature, WebXRFeatureNameType } from "@babylonjs/core/XR/webXRFeaturesManager";
import { WebXRSessionManager } from "@babylonjs/core/XR/webXRSessionManager";
import havokPhysics from "@babylonjs/havok";
// import { ShowInspector } from "@babylonjs/inspector";
import { GetMmdWasmInstance, MmdPhysics, MmdWasmInstanceTypeMR, MmdWasmRuntime } from "babylon-mmd";
import { MmdStandardMaterialBuilder } from "babylon-mmd/esm/Loader/mmdStandardMaterialBuilder";
import { BvmdLoader } from "babylon-mmd/esm/Loader/Optimized/bvmdLoader";
import { VmdLoader } from "babylon-mmd/esm/Loader/vmdLoader";
import type { MmdAnimation } from "babylon-mmd/esm/Loader/Animation/mmdAnimation";
import type { MmdMesh } from "babylon-mmd/esm/Runtime/mmdMesh";
import { MmdStandardMaterialProxy } from "babylon-mmd/esm/Runtime/mmdStandardMaterialProxy";
// import { SdefInjector } from "babylon-mmd/esm/Loader/sdefInjector";
import { StreamAudioPlayer } from "babylon-mmd/esm/Runtime/Audio/streamAudioPlayer";
import { MmdCamera } from "babylon-mmd/esm/Runtime/mmdCamera";
import { MmdPlayerControl } from "babylon-mmd/esm/Runtime/Util/mmdPlayerControl";

import { fetchMediaCatalog, fetchModelCatalog } from "./modelLibrary";
import type { IMediaCatalog, IMediaFolderEntry, IModelCatalogEntry } from "./modelLibrary";
import type { ISceneBuilder } from "./baseRuntime";
// import { PerformanceProfiler } from "./performanceProfiler";
import {
    installWorldSpaceMmdSphereMap,
    type MmdSphereMapMode,
    setMmdSphereMapMode} from "./worldSpaceMmdSphereMap";

export class SceneBuilder implements ISceneBuilder {
    public async build(canvas: HTMLCanvasElement, engine: AbstractEngine): Promise<Scene> {
        // for apply SDEF on shadow, outline, depth rendering
        // SdefInjector.OverrideEngineCreateEffect(engine);

        RegisterColorCurves();

        const scene = new Scene(engine);
        scene.clearColor = new Color4(0.95, 0.95, 0.95, 1.0);
        (window as Window & { debugScene?: Scene }).debugScene = scene;

        // ShowInspector(scene);


        const mmdRoot = new TransformNode("mmdRoot", scene);

        // mmd camera for play mmd camera animation
        const mmdCamera = new MmdCamera("mmdCamera", new Vector3(0, 10, 0), scene);
        mmdCamera.maxZ = 300;
        mmdCamera.minZ = 1;
        mmdCamera.parent = mmdRoot;

        // optional manual orbit camera (kept for desktop preview; not active by default)
        const camera = new ArcRotateCamera("arcRotateCamera", 0, 0, 45, new Vector3(0, 10, 1), scene);
        camera.parent = mmdRoot;
        camera.maxZ = 1000;
        camera.minZ = 0.1;
        camera.setPosition(new Vector3(0, 10, -45));
        camera.attachControl(canvas, false);
        camera.inertia = 0.8;
        camera.speed = 4;

        const hemisphericLight = new HemisphericLight("HemisphericLight", new Vector3(0, 1, 0), scene);
        hemisphericLight.intensity = 0.4;
        hemisphericLight.specular = new Color3(0, 0, 0);
        hemisphericLight.groundColor = new Color3(1, 1, 1);

        const directionalLight = new DirectionalLight("DirectionalLight", new Vector3(0.5, -1, 1), scene);
        directionalLight.intensity = 0.6;
        directionalLight.shadowEnabled = false;

        // Initialize Havok and the MMD WASM runtime in parallel.
        const [havokInstance, wasmInstance] = await Promise.all([
            havokPhysics(),
            GetMmdWasmInstance(new MmdWasmInstanceTypeMR())
        ]);

        const havokPlugin = new HavokPlugin(true, havokInstance);
        // Keep the original MMD/Havok simulation units. XR coordinates are
        // scaled separately through WebXRSessionManager.worldScalingFactor.
        scene.enablePhysics(new Vector3(0, -98, 0), havokPlugin);

        // Use MmdPhysics to adapt Babylon Physics V2/Havok to MMD rigid bodies.
        // Keep MmdWasmRuntime for its faster WASM animation evaluation.
        const mmdRuntime = new MmdWasmRuntime(
            wasmInstance,
            scene,
            new MmdPhysics(scene)
        );
        mmdRuntime.register(scene);

        // set audio player (XR entry music)
        const audioPlayer = new StreamAudioPlayer(scene);
        audioPlayer.preservesPitch = false;
        mmdRuntime.setAudioPlayer(audioPlayer);

        let activeAnimation: MmdAnimation | null = null;
        let cameraAnimationRegistered = false;

        // create youtube like player control
        const mmdPlayerControl = new MmdPlayerControl(scene, mmdRuntime, audioPlayer);
        mmdPlayerControl.showPlayerControl();

        // show loading screen
        engine.displayLoadingUI();

        // Discover available models for the library UI, but do not load one
        // automatically. Model loading will happen only after the user selects
        // an entry from the model library.
        let modelEntries: IModelCatalogEntry[] = [];
        let mediaCatalog: IMediaCatalog = { version: 1, folders: [] };
        try {
            const modelCatalog = await fetchModelCatalog();
            modelEntries = modelCatalog.models;
            console.info(
                `[ModelLibrary] Discovered ${modelCatalog.count} supported model files.`,
                modelCatalog.models
            );
        } catch (error) {
            console.warn(
                "[ModelLibrary] Could not retrieve the model catalogue.",
                error
            );
        }
        try {
            mediaCatalog = await fetchMediaCatalog();
            console.info(
                `[MediaLibrary] Discovered media in ${mediaCatalog.folders.length} folders.`,
                mediaCatalog.folders
            );
        } catch (error) {
            console.warn("[MediaLibrary] Could not retrieve the motion/audio catalogue.", error);
        }

        // Keep the sphere-map shader patch ready for models loaded later.
        await installWorldSpaceMmdSphereMap(engine.isWebGPU);

        // There is intentionally no default MMD model or motion loaded here.
        // The scene remains empty until the user chooses a model.
        scene.onAfterRenderObservable.addOnce(() => engine.hideLoadingUI());

        // Target real-world height for Miku in immersive AR.
        const targetMikuHeightMeters = 1.58;
        let xrWorldScalingFactor = 1;
        let updateXrWorldScaling: ((factor: number) => void) | null = null;

        // Keep the scene mutable until a model is selected and its materials are created.
        scene.skipPointerMovePicking = true;
        scene.skipPointerDownPicking = true;
        scene.skipPointerUpPicking = true;

        scene.activeCameras = [mmdCamera];

        let immersiveArActive = false;
        let activeView: "mmdCamera" | "camera" = "mmdCamera";

        let cameraToggleButton: HTMLButtonElement | null = null;
        let sphereMapSelect: HTMLSelectElement | null = null;

        // WebXR experience for AR
        const immersiveArSupported =
            await WebXRSessionManager.IsSessionSupportedAsync("immersive-ar");

        if (immersiveArSupported) {
            try {
                const webXrExperience = await scene.createDefaultXRExperienceAsync({
                    uiOptions: {
                        sessionMode: "immersive-ar",
                        referenceSpaceType: "local-floor"
                    },
                    // Ask the XR runtime for every optional native capability it
                    // recognizes. Unsupported capabilities must not block AR.
                    optionalFeatures: true,
                    outputCanvasOptions: {
                        canvasOptions: {
                            framebufferScaleFactor: 1,
                            antialias: true,
                            alpha: true,
                            depth: true,
                            stencil: false
                        }
                    }
                });

                console.info("[WebXR] Immersive AR initialized.");

                const featuresManager = webXrExperience.baseExperience.featuresManager;

                // WebGPU XR requires the Layers feature.
                // For WebGL, retain the default XRWebGLLayer path while testing
                // the framebuffer persistence issue.
                if (engine.isWebGPU) {
                    featuresManager.enableFeature(WebXRFeatureName.LAYERS, "latest");
                } else {
                    console.info(
                        "[WebXR] WebGL backend: using default XRWebGLLayer; Layers feature disabled."
                    );
                }

                const sessionManager = webXrExperience.baseExperience.sessionManager;

                // Head and controller collision proxies are animated (kinematic)
                // bodies. Their target transforms are driven by XR tracking, so
                // they push MMD rigid bodies without being pushed around.
                const headProxy = new TransformNode("xrHeadCollisionProxy", scene);
                let headBody = new PhysicsBody(
                    headProxy,
                    PhysicsMotionType.ANIMATED,
                    false,
                    scene
                );
                const headShape = new PhysicsShapeSphere(
                    Vector3.Zero(),
                    0.13 * xrWorldScalingFactor,
                    scene
                );
                headShape.material = { friction: 0.45, restitution: 0 };
                headBody.shape = headShape;
                headBody.setMassProperties({ mass: 0 });

                let controllerShape = new PhysicsShapeSphere(
                    Vector3.Zero(),
                    0.055 * xrWorldScalingFactor,
                    scene
                );
                controllerShape.material = { friction: 0.45, restitution: 0 };

                const controllerBodies = new Map<TransformNode, PhysicsBody>();

                // The model is selected after XR initialization. Update the
                // session conversion and collision proxy sizes once its height is known.
                updateXrWorldScaling = (factor: number): void => {
                    xrWorldScalingFactor = factor;
                    sessionManager.worldScalingFactor = factor;

                    const nextHeadShape = new PhysicsShapeSphere(
                        Vector3.Zero(),
                        0.13 * factor,
                        scene
                    );
                    nextHeadShape.material = { friction: 0.45, restitution: 0 };
                    headBody.shape = nextHeadShape;

                    controllerShape = new PhysicsShapeSphere(
                        Vector3.Zero(),
                        0.055 * factor,
                        scene
                    );
                    controllerShape.material = { friction: 0.45, restitution: 0 };
                    for (const body of controllerBodies.values()) {
                        body.shape = controllerShape;
                    }

                    console.info(
                        `[WebXR] World scaling updated: ${factor.toFixed(5)} MMD units per meter.`
                    );
                };
                const controllerProxies = new Map<object, TransformNode>();
                let headCollisionEnabled = true;
                let controllerCollisionEnabled = true;
                let handCollisionEnabled = false;

                scene.onBeforeRenderObservable.add(() => {
                    if (!immersiveArActive) return;

                    const xrCamera = webXrExperience.baseExperience.camera;
                    const headPosition = xrCamera.globalPosition;
                    if (headCollisionEnabled) {
                        headBody.setTargetTransform(headPosition, Quaternion.Identity());
                    }

                    if (!controllerCollisionEnabled) return;
                    for (const controller of webXrExperience.input.controllers) {
                        const grip = controller.grip;
                        if (!grip) continue;

                        let proxy = controllerProxies.get(controller);
                        let body: PhysicsBody | undefined;
                        if (!proxy) {
                            proxy = new TransformNode("xrControllerCollisionProxy", scene);
                            body = new PhysicsBody(
                                proxy,
                                PhysicsMotionType.ANIMATED,
                                false,
                                scene
                            );
                            body.shape = controllerShape;
                            body.setMassProperties({ mass: 0 });
                            controllerProxies.set(controller, proxy);
                            controllerBodies.set(proxy, body);
                        } else {
                            body = controllerBodies.get(proxy);
                        }

                        if (body) {
                            body.setTargetTransform(
                                grip.getAbsolutePosition(),
                                Quaternion.Identity()
                            );
                        }
                    }
                });

                // WebXR feature and interaction controls. The list is generated
                // from Babylon's registered feature modules; unsupported modules
                // are reported when the user attempts to enable them.
                const featurePanel = document.createElement("section");
                featurePanel.setAttribute("aria-label", "WebXR features");
                Object.assign(featurePanel.style, {
                    position: "fixed",
                    top: "88px",
                    right: "10px",
                    zIndex: "1001",
                    width: "min(300px, calc(100vw - 20px))",
                    maxHeight: "min(65vh, 520px)",
                    overflowY: "auto",
                    padding: "10px",
                    color: "#fff",
                    background: "rgba(12, 16, 24, 0.88)",
                    border: "1px solid rgba(255,255,255,0.28)",
                    borderRadius: "8px",
                    font: "12px/1.4 sans-serif",
                    boxSizing: "border-box"
                });

                const panelTitle = document.createElement("div");
                panelTitle.textContent = "WebXR features";
                Object.assign(panelTitle.style, {
                    fontSize: "14px",
                    fontWeight: "700",
                    marginBottom: "8px"
                });
                featurePanel.appendChild(panelTitle);

                // Image tracking needs at least one reference image supplied by
                // the app before the feature can be enabled.
                let imageTrackingUrl: string | null = null;
                const imageTrackingSetup = document.createElement("div");
                Object.assign(imageTrackingSetup.style, {
                    padding: "6px 0 8px",
                    borderBottom: "1px solid rgba(255,255,255,0.2)"
                });
                const imageTrackingLabel = document.createElement("label");
                imageTrackingLabel.textContent = "Image tracking target (assumed width: 15 cm)";
                imageTrackingLabel.style.display = "block";
                imageTrackingLabel.style.marginBottom = "4px";
                const imageTrackingInput = document.createElement("input");
                imageTrackingInput.type = "file";
                imageTrackingInput.accept = "image/*";
                imageTrackingInput.style.maxWidth = "100%";
                const imageTrackingStatus = document.createElement("small");
                imageTrackingStatus.textContent = "Choose an image before enabling image tracking.";
                imageTrackingStatus.style.display = "block";
                imageTrackingStatus.style.opacity = "0.7";
                imageTrackingInput.addEventListener("change", () => {
                    const file = imageTrackingInput.files?.[0];
                    if (!file) return;
                    if (featuresManager.getEnabledFeatures().includes(WebXRFeatureName.IMAGE_TRACKING)) {
                        imageTrackingStatus.textContent = "Disable image tracking before replacing its target.";
                        return;
                    }
                    if (imageTrackingUrl) URL.revokeObjectURL(imageTrackingUrl);
                    imageTrackingUrl = URL.createObjectURL(file);
                    imageTrackingStatus.textContent = `Loaded: ${file.name} (15 cm assumed width)`;
                });
                imageTrackingSetup.append(imageTrackingLabel, imageTrackingInput, imageTrackingStatus);
                featurePanel.appendChild(imageTrackingSetup);

                const addFeatureToggle = (
                    label: string,
                    enabled: boolean,
                    onToggle: (checked: boolean) => void,
                    statusText = "App feature"
                ): void => {
                    const row = document.createElement("label");
                    Object.assign(row.style, {
                        display: "grid",
                        gridTemplateColumns: "18px 1fr",
                        columnGap: "7px",
                        alignItems: "start",
                        padding: "5px 0",
                        borderTop: "1px solid rgba(255,255,255,0.12)",
                        cursor: "pointer"
                    });
                    const checkbox = document.createElement("input");
                    checkbox.type = "checkbox";
                    checkbox.checked = enabled;
                    checkbox.style.margin = "2px 0 0";
                    const textContainer = document.createElement("span");
                    const name = document.createElement("span");
                    name.textContent = label;
                    name.style.display = "block";
                    const status = document.createElement("small");
                    status.textContent = statusText;
                    status.style.opacity = "0.7";
                    textContainer.append(name, status);
                    checkbox.addEventListener("change", () => {
                        try {
                            onToggle(checkbox.checked);
                            status.textContent = checkbox.checked ? "Enabled" : "Disabled";
                        } catch (error) {
                            checkbox.checked = !checkbox.checked;
                            status.textContent = error instanceof Error ? error.message : "Unavailable";
                            console.info(`[WebXR Feature] ${label} could not be changed.`, error);
                        }
                    });
                    row.append(checkbox, textContainer);
                    featurePanel.appendChild(row);
                };

                addFeatureToggle("Head collision", headCollisionEnabled, (enabled) => {
                    headCollisionEnabled = enabled;
                    headBody.shape = enabled ? headShape : null;
                }, "Kinematic head sphere · 13 cm");

                addFeatureToggle("Controller collision", controllerCollisionEnabled, (enabled) => {
                    controllerCollisionEnabled = enabled;
                    for (const body of controllerBodies.values()) {
                        body.shape = enabled ? controllerShape : null;
                    }
                }, "Kinematic controller spheres");

                addFeatureToggle("Hand-joint collision", handCollisionEnabled, (enabled) => {
                    if (enabled) {
                        featuresManager.enableFeature(
                            WebXRFeatureName.HAND_TRACKING,
                            "latest",
                            {
                                xrInput: webXrExperience.input,
                                jointMeshes: {
                                    enablePhysics: true,
                                    physicsProps: { friction: 0.45, restitution: 0 }
                                }
                            }
                        );
                    } else {
                        featuresManager.disableFeature(WebXRFeatureName.HAND_TRACKING);
                    }
                    handCollisionEnabled = enabled;
                }, "Tracked finger and palm joints");

                const registeredFeatures = WebXRFeaturesManager.GetAvailableFeatures();
                const customFeatureNames = new Set<string>([
                    WebXRFeatureName.HAND_TRACKING
                ]);
                const featureHeading = document.createElement("div");
                featureHeading.textContent = "Babylon WebXR modules";
                Object.assign(featureHeading.style, {
                    fontWeight: "700",
                    marginTop: "10px",
                    paddingTop: "8px",
                    borderTop: "1px solid rgba(255,255,255,0.25)"
                });
                featurePanel.appendChild(featureHeading);

                const getDefaultFeatureOptions = (featureName: string): unknown => {
                    switch (featureName) {
                        case WebXRFeatureName.ANCHOR_SYSTEM:
                            return {
                                worldParentNode: mmdRoot,
                                doNotRemoveAnchorsOnSessionEnded: true
                            };
                        case WebXRFeatureName.BACKGROUND_REMOVER:
                            return {
                                environmentHelperRemovalFlags: { skyBox: true, ground: false }
                            };
                        case WebXRFeatureName.DEPTH_SENSING:
                            return {
                                dataFormatPreference: ["ushort", "float"],
                                usagePreference: ["cpu", "gpu"]
                            };
                        case WebXRFeatureName.DOM_OVERLAY:
                            return { element: featurePanel };
                        case WebXRFeatureName.IMAGE_TRACKING:
                            if (!imageTrackingUrl) {
                                throw new Error("Choose an image tracking target above first");
                            }
                            return {
                                images: [{
                                    src: imageTrackingUrl,
                                    estimatedRealWorldWidth: 0.15
                                }]
                            };
                        case WebXRFeatureName.LIGHT_ESTIMATION:
                            return {
                                createDirectionalLightSource: true,
                                lightEstimationPollInterval: 1000,
                                cubeMapPollInterval: 1000
                            };
                        case WebXRFeatureName.MESH_DETECTION:
                            return { worldParentNode: mmdRoot, convertCoordinateSystems: true };
                        case WebXRFeatureName.PLANE_DETECTION:
                            return { worldParentNode: mmdRoot };
                        case WebXRFeatureName.PHYSICS_CONTROLLERS:
                            return {
                                xrInput: webXrExperience.input,
                                physicsProperties: {
                                    useControllerMesh: false,
                                    impostorSize: 0.1,
                                    friction: 0.45,
                                    restitution: 0
                                }
                            };
                        case WebXRFeatureName.MOVEMENT:
                            return {
                                xrInput: webXrExperience.input,
                                movementOrientationFollowsViewerPose: true,
                                movementOrientationFollowsController: false
                            };
                        case WebXRFeatureName.NEAR_INTERACTION:
                            return { xrInput: webXrExperience.input };
                        case WebXRFeatureName.POINTER_SELECTION:
                            return {
                                xrInput: webXrExperience.input,
                                disablePointerUpOnTouchOut: false,
                                forceGazeMode: false,
                                disableScenePointerVectorUpdate: false
                            };
                        case WebXRFeatureName.TELEPORTATION:
                            return {
                                xrInput: webXrExperience.input,
                                floorMeshes: []
                            };
                        default:
                            // Several modules have no mandatory constructor options.
                            return undefined;
                    }
                };

                console.info(
                    `[WebXR] Registered ${registeredFeatures.length} Babylon feature modules:`,
                    registeredFeatures
                );

                for (const featureName of registeredFeatures) {
                    if (customFeatureNames.has(featureName)) continue;
                    const initiallyEnabled = featuresManager.getEnabledFeatures().includes(featureName);
                    addFeatureToggle(featureName, initiallyEnabled, (enabled) => {
                        if (
                            featureName === WebXRFeatureName.LAYERS &&
                            !engine.isWebGPU
                        ) {
                            console.warn(
                                "[WebXR] Testing composition layers on WebGL. " +
                                "This is experimental for this app and may affect passthrough rendering."
                            );
                        }
                        if (enabled) {
                            const feature = featuresManager.enableFeature(
                                featureName as WebXRFeatureNameType,
                                "latest",
                                getDefaultFeatureOptions(featureName) as never,
                                true,
                                false
                            ) as IWebXRFeature;
                            if (!feature.isCompatible()) {
                                featuresManager.disableFeature(featureName);
                                throw new Error("Not supported by this browser/runtime");
                            }
                        } else if (!featuresManager.disableFeature(featureName)) {
                            throw new Error("Could not disable this feature");
                        }
                    }, initiallyEnabled ? "Enabled" : "Available to try");
                }

                document.body.appendChild(featurePanel);
                scene.onDisposeObservable.add(() => {
                    if (imageTrackingUrl) URL.revokeObjectURL(imageTrackingUrl);
                });

                sessionManager.worldScalingFactor = xrWorldScalingFactor;
                console.info(
                    `[WebXR] World scaling: ${xrWorldScalingFactor.toFixed(5)} MMD units per meter.`
                );

                sessionManager.onXRSessionInit.add(() => {
                    immersiveArActive = true;
                    cameraToggleButton.hidden = true;
                    sphereMapSelect.value = "World-anchored XR";
                    setMmdSphereMapMode("world-anchored");
                    sessionManager.updateTargetFrameRate(120);

                    scene.clearColor = new Color4(0, 0, 0, 0);

                    // window.mmdProfiler = new PerformanceProfiler(scene);

                    const session = webXrExperience.baseExperience.sessionManager.session;
                    const layer = session?.renderState.baseLayer;

                    console.log("[AA] XR layer antialias:", layer?.antialias);

                    scene.activeCameras = [
                        webXrExperience.baseExperience.camera
                    ];
                });

                sessionManager.onXRFrameObservable.addOnce ((xrFrame) => {
                    const state = xrFrame.session.renderState;
                    const layer = state.baseLayer;
                    if (sessionManager.isFixedFoveationSupported) {
                        sessionManager.fixedFoveation = 1;
                    }

                    console.log("[AA] Base layer:", layer);
                    console.log("[AA] Base layer antialias:", layer?.antialias);
                    console.log("[AA] XR layers:", state.layers);
                });

                sessionManager.onXRSessionEnded.add(() => {

                    immersiveArActive = false;

                    cameraToggleButton.hidden = false;

                    scene.clearColor = new Color4(0.95, 0.95, 0.95, 1.0);
                    // window.mmdProfiler?.exportCsv();
                    // window.mmdProfiler?.dispose();

                    scene.activeCameras = [mmdCamera];
                });

            } catch (error) {
                console.warn(
                    "[WebXR] AR initialization failed; continuing without XR.",
                    error
                );
            }
        } else {
            console.info(
                "[WebXR] Immersive AR unavailable; continuing without XR."
            );
        }

        // Desktop camera selector
        cameraToggleButton = document.createElement("button");
        cameraToggleButton.textContent = activeView;
        cameraToggleButton.style.position = "fixed";
        cameraToggleButton.style.top = "10px";
        cameraToggleButton.style.right = "10px";
        cameraToggleButton.style.zIndex = "1000";
        cameraToggleButton.style.padding = "6px 10px";
        cameraToggleButton.style.background = "rgba(0, 0, 0, 0.2)";
        cameraToggleButton.style.color = "#fff";
        cameraToggleButton.style.border = "1px solid rgba(255,255,255,0.6)";
        cameraToggleButton.style.borderRadius = "4px";
        cameraToggleButton.style.cursor = "pointer";

        cameraToggleButton.addEventListener("click", () => {
            if (immersiveArActive) return;

            activeView =
                activeView === "mmdCamera" ? "camera" : "mmdCamera";

            scene.activeCameras = [
                activeView === "mmdCamera" ? mmdCamera : camera
            ];

            cameraToggleButton!.textContent = activeView;
        });

        document.body.appendChild(cameraToggleButton);

        // Sphere-map selector
        sphereMapSelect = document.createElement("select");
        sphereMapSelect.setAttribute("aria-label", "MMD sphere-map mode");

        sphereMapSelect.style.position = "fixed";
        sphereMapSelect.style.top = "48px";
        sphereMapSelect.style.right = "10px";
        sphereMapSelect.style.zIndex = "1000";
        sphereMapSelect.style.padding = "6px 8px";
        sphereMapSelect.style.background = "rgba(0, 0, 0, 0.2)";
        sphereMapSelect.style.color = "#fff";
        sphereMapSelect.style.border = "1px solid rgba(255,255,255,0.6)";
        sphereMapSelect.style.borderRadius = "4px";
        sphereMapSelect.style.cursor = "pointer";

        const sphereMapOptions: {
            value: MmdSphereMapMode;
            label: string;
        }[] = [
            {
                value: "camera-relative",
                label: "Camera-relative"
            },
            {
                value: "world-space normal mapping",
                label: "Sticker when Miku is not moving"
            },
            {
                value: "world-anchored",
                label: "World-anchored"
            }
        ];

        for (const optionData of sphereMapOptions) {
            const option = document.createElement("option");
            option.value = optionData.value;
            option.textContent = optionData.label;
            sphereMapSelect.appendChild(option);
        }

        sphereMapSelect.value = "world-space normal mapping";
        setMmdSphereMapMode("world-space normal mapping");

        sphereMapSelect.addEventListener("change", () => {
            const selectedMode =
                sphereMapSelect!.value as MmdSphereMapMode;

            setMmdSphereMapMode(selectedMode);

            console.info(
                `[SphereMap] Mode changed to: ${selectedMode}`
            );
        });

        document.body.appendChild(sphereMapSelect);

        // Model library UI: models are loaded only after an explicit selection.
        let activeContainer: AssetContainer | null = null;
        let activeMmdModel: ReturnType<typeof mmdRuntime.createMmdModel> | null = null;
        let modelLoadInProgress = false;

        const modelPanel = document.createElement("section");
        modelPanel.setAttribute("aria-label", "MMD model library");
        Object.assign(modelPanel.style, {
            position: "fixed",
            top: "88px",
            left: "10px",
            zIndex: "1000",
            width: "min(340px, calc(100vw - 20px))",
            maxHeight: "min(82vh, 720px)",
            overflowY: "auto",
            padding: "12px",
            color: "#fff",
            background: "rgba(12, 16, 24, 0.9)",
            border: "1px solid rgba(255,255,255,0.3)",
            borderRadius: "8px",
            boxSizing: "border-box",
            font: "13px/1.4 sans-serif"
        });

        const modelPanelTitle = document.createElement("div");
        modelPanelTitle.textContent = "Model library";
        Object.assign(modelPanelTitle.style, {
            fontSize: "15px",
            fontWeight: "700",
            marginBottom: "8px"
        });

        const modelSearchInput = document.createElement("input");
        modelSearchInput.type = "search";
        modelSearchInput.placeholder = "Search models...";
        modelSearchInput.setAttribute("aria-label", "Search models");
        Object.assign(modelSearchInput.style, {
            width: "100%",
            boxSizing: "border-box",
            padding: "7px 8px",
            marginBottom: "8px",
            color: "#fff",
            background: "rgba(255,255,255,0.1)",
            border: "1px solid rgba(255,255,255,0.3)",
            borderRadius: "4px"
        });

        const modelSelect = document.createElement("select");
        modelSelect.setAttribute("aria-label", "Select an MMD model");
        modelSelect.size = 7;
        Object.assign(modelSelect.style, {
            display: "block",
            width: "100%",
            minHeight: "150px",
            boxSizing: "border-box",
            padding: "4px",
            color: "#fff",
            background: "#202630",
            border: "1px solid rgba(255,255,255,0.3)",
            borderRadius: "4px"
        });

        const modelPreview = document.createElement("div");
        Object.assign(modelPreview.style, {
            display: "flex",
            gap: "10px",
            alignItems: "center",
            minHeight: "72px",
            marginTop: "8px"
        });

        const modelThumbnail = document.createElement("img");
        modelThumbnail.alt = "Selected model thumbnail";
        Object.assign(modelThumbnail.style, {
            display: "none",
            width: "64px",
            height: "64px",
            objectFit: "cover",
            borderRadius: "4px",
            background: "rgba(255,255,255,0.08)"
        });

        const modelDetails = document.createElement("div");
        modelDetails.textContent = modelEntries.length > 0
            ? `${modelEntries.length} models found in /res`
            : "No models found. Add BPMX, PMX, or PMD files under /res.";
        modelDetails.style.minWidth = "0";
        modelDetails.style.overflowWrap = "anywhere";

        modelPreview.append(modelThumbnail, modelDetails);

        const loadModelButton = document.createElement("button");
        loadModelButton.type = "button";
        loadModelButton.textContent = "Load selected model";
        Object.assign(loadModelButton.style, {
            width: "100%",
            padding: "8px 10px",
            marginTop: "8px",
            color: "#fff",
            background: "#2865a8",
            border: "0",
            borderRadius: "4px",
            cursor: "pointer"
        });

        const modelStatus = document.createElement("div");
        modelStatus.setAttribute("role", "status");
        modelStatus.setAttribute("aria-live", "polite");
        modelStatus.textContent = modelEntries.length > 0
            ? "Choose a model, then select Load."
            : "The model catalogue is empty or unavailable.";
        Object.assign(modelStatus.style, {
            minHeight: "18px",
            marginTop: "7px",
            opacity: "0.85",
            overflowWrap: "anywhere"
        });

        const renderModelOptions = (filterText: string): void => {
            const query = filterText.trim().toLocaleLowerCase();
            const filteredEntries = modelEntries.filter((entry) =>
                `${entry.name} ${entry.folder} ${entry.format}`.toLocaleLowerCase().includes(query)
            );
            modelSelect.replaceChildren();

            for (const entry of filteredEntries) {
                const option = document.createElement("option");
                option.value = entry.id;
                option.textContent = `${entry.name} — ${entry.format} — ${entry.folder || "/"}`;
                modelSelect.appendChild(option);
            }

            if (filteredEntries.length > 0) {
                modelSelect.selectedIndex = 0;
                updateModelPreview();
            } else {
                modelThumbnail.removeAttribute("src");
                modelThumbnail.style.display = "none";
                modelDetails.textContent = "No matching models.";
            }
        };

        const updateModelPreview = (): void => {
            const selectedEntry = modelEntries.find((entry) => entry.id === modelSelect.value);
            if (!selectedEntry) return;

            modelDetails.textContent = `${selectedEntry.name}\n${selectedEntry.folder || "/"} • ${selectedEntry.format}`;
            if (selectedEntry.thumbnail) {
                const thumbnailPath = selectedEntry.thumbnail.split("/").map(encodeURIComponent).join("/");
                modelThumbnail.src = `/res/${thumbnailPath}`;
                modelThumbnail.style.display = "block";
            } else {
                modelThumbnail.removeAttribute("src");
                modelThumbnail.style.display = "none";
            }
        };

        modelSearchInput.addEventListener("input", () => renderModelOptions(modelSearchInput.value));
        modelSelect.addEventListener("change", updateModelPreview);

        loadModelButton.addEventListener("click", async () => {
            const selectedEntry = modelEntries.find((entry) => entry.id === modelSelect.value);
            if (!selectedEntry || modelLoadInProgress) return;

            // Only accept catalogue-relative paths with supported MMD extensions.
            const normalizedFile = selectedEntry.file.replace(/\\/g, "/");
            if (
                normalizedFile.startsWith("/") ||
                normalizedFile.split("/").some((segment) => segment === "." || segment === "..") ||
                !/\.(bpmx|pmx|pmd)$/i.test(normalizedFile)
            ) {
                modelStatus.textContent = "Rejected an invalid model path from the catalogue.";
                return;
            }

            modelLoadInProgress = true;
            loadModelButton.disabled = true;
            loadModelButton.textContent = "Loading...";
            modelStatus.textContent = `Loading ${selectedEntry.name}...`;
            scene.unfreezeMaterials();
            scene.blockMaterialDirtyMechanism = false;

            let nextContainer: AssetContainer | null = null;
            try {
                const materialBuilder = new MmdStandardMaterialBuilder();
                materialBuilder.loadOutlineRenderingProperties = (): void => {};

                const modelPath = normalizedFile.split("/").map(encodeURIComponent).join("/");
                nextContainer = await LoadAssetContainerAsync(
                    `res/${modelPath}`,
                    scene,
                    {
                        pluginOptions: {
                            mmdmodel: {
                                materialBuilder
                            }
                        }
                    }
                );

                const modelMesh = nextContainer.meshes[0] as MmdMesh | undefined;
                if (!modelMesh) {
                    throw new Error("The selected file did not contain an MMD model mesh.");
                }

                nextContainer.addAllToScene();
                modelMesh.parent = mmdRoot;

                // Measure actual geometry vertices rather than getBoundingInfo():
                // Babylon-MMD adds a 10-unit animated-mesh bounds margin.
                mmdRoot.position.y = 0;
                mmdRoot.scaling.setAll(1);
                let minimumY = Number.POSITIVE_INFINITY;
                let maximumY = Number.NEGATIVE_INFINITY;
                let geometryMeshCount = 0;
                let totalVertexCount = 0;
                const worldPosition = new Vector3();

                for (const geometryMesh of modelMesh.metadata.meshes) {
                    const positions = geometryMesh.getVerticesData("position");
                    if (positions === null || positions.length < 3) continue;

                    const worldMatrix = geometryMesh.computeWorldMatrix(true);
                    for (let index = 0; index + 2 < positions.length; index += 3) {
                        Vector3.TransformCoordinatesFromFloatsToRef(
                            positions[index],
                            positions[index + 1],
                            positions[index + 2],
                            worldMatrix,
                            worldPosition
                        );
                        minimumY = Math.min(minimumY, worldPosition.y);
                        maximumY = Math.max(maximumY, worldPosition.y);
                        totalVertexCount += 1;
                    }
                    geometryMeshCount += 1;
                }

                const modelHeightInSourceUnits = maximumY - minimumY;
                if (
                    geometryMeshCount === 0 ||
                    totalVertexCount === 0 ||
                    !Number.isFinite(modelHeightInSourceUnits) ||
                    modelHeightInSourceUnits <= 0
                ) {
                    throw new Error(
                        `Cannot determine model height from vertex data: ${geometryMeshCount} geometry meshes, ` +
                        `${totalVertexCount} vertices, height ${modelHeightInSourceUnits}.`
                    );
                }

                // Preserve native MMD/Havok units. Convert only the XR world:
                // model height / 1.58 m gives MMD units per real-world meter.
                const nextXrWorldScalingFactor = modelHeightInSourceUnits / targetMikuHeightMeters;
                mmdRoot.position.y = -minimumY;
                mmdRoot.scaling.setAll(1);
                if (updateXrWorldScaling) {
                    updateXrWorldScaling(nextXrWorldScalingFactor);
                } else {
                    xrWorldScalingFactor = nextXrWorldScalingFactor;
                }

                console.info(
                    `[ModelScale] Geometry meshes: ${geometryMeshCount}, vertices: ${totalVertexCount}. ` +
                    `Source bounds Y: ${minimumY.toFixed(3)} to ${maximumY.toFixed(3)} ` +
                    `(${modelHeightInSourceUnits.toFixed(3)} units); target height: ${targetMikuHeightMeters.toFixed(2)} m; ` +
                    `XR scale: ${nextXrWorldScalingFactor.toFixed(5)} MMD units/m.`
                );

                const nextMmdModel = mmdRuntime.createMmdModel(modelMesh, {
                    trimMetadata: false,
                    buildPhysics: true,
                    materialProxyConstructor: MmdStandardMaterialProxy
                });

                // Remove every imported node from the previous AssetContainer.
                // destroyMmdModel removes runtime registrations and disposes the
                // resources it manages, but the container can still own additional
                // imported scene entries. Do not dispose the container as that can
                // double-dispose resources already released by the MMD runtime.
                const previousContainer = activeContainer;
                const previousMmdModel = activeMmdModel;
                previousContainer?.removeAllFromScene();
                if (previousMmdModel) {
                    mmdRuntime.destroyMmdModel(previousMmdModel);
                }

                activeContainer = nextContainer;
                activeMmdModel = nextMmdModel;
                nextContainer = null;

                if (activeAnimation) {
                    const modelAnimationHandle = nextMmdModel.createRuntimeAnimation(activeAnimation);
                    nextMmdModel.setRuntimeAnimation(modelAnimationHandle);
                    // Evaluate frame zero before resetting Havok bodies. This
                    // initializes physics in the animated pose without autoplay.
                    await mmdRuntime.seekAnimation(0, true);
                    mmdRuntime.initializeMmdModelPhysics(nextMmdModel);
                    if (!cameraAnimationRegistered) {
                        const cameraAnimationHandle = mmdCamera.createRuntimeAnimation(activeAnimation);
                        mmdCamera.setRuntimeAnimation(cameraAnimationHandle);
                        mmdRuntime.addAnimatable(mmdCamera);
                        cameraAnimationRegistered = true;
                    }
                } else {
                    // No motion is loaded yet; initialize physics from the bind pose.
                    mmdRuntime.initializeMmdModelPhysics(nextMmdModel);
                }

                const bounds = modelMesh.getBoundingInfo().boundingSphere;
                camera.setTarget(bounds.centerWorld);
                camera.radius = Math.max(bounds.radiusWorld * 3.5, 5);
                if (!immersiveArActive) {
                    activeView = "camera";
                    scene.activeCameras = [camera];
                    if (cameraToggleButton) cameraToggleButton.textContent = activeView;
                }

                for (const mesh of activeContainer.meshes) {
                    mesh.isPickable = false;
                }

                modelStatus.textContent = `Loaded: ${selectedEntry.name}`;
                console.info("[ModelLibrary] Loaded model.", selectedEntry);
            } catch (error) {
                nextContainer?.dispose();
                console.error("[ModelLibrary] Model loading failed.", error);
                modelStatus.textContent = error instanceof Error
                    ? `Load failed: ${error.message}`
                    : `Load failed: ${String(error)}`;
            } finally {
                modelLoadInProgress = false;
                loadModelButton.disabled = false;
                loadModelButton.textContent = "Load selected model";
            }
        });

        modelPanel.append(
            modelPanelTitle,
            modelSearchInput,
            modelSelect,
            modelPreview,
            loadModelButton,
            modelStatus
        );
        renderModelOptions("");

        // Select one folder to load its motion files and audio together.
        const mediaSection = document.createElement("div");
        mediaSection.setAttribute("aria-label", "Motion and audio controls");
        Object.assign(mediaSection.style, {
            marginTop: "12px",
            paddingTop: "10px",
            borderTop: "1px solid rgba(255,255,255,0.25)"
        });

        const mediaTitle = document.createElement("div");
        mediaTitle.textContent = "Motion + audio";
        Object.assign(mediaTitle.style, {
            fontSize: "15px",
            fontWeight: "700",
            marginBottom: "8px"
        });

        const folderSelect = document.createElement("select");
        folderSelect.setAttribute("aria-label", "Motion and audio folder");
        Object.assign(folderSelect.style, {
            width: "100%",
            padding: "7px",
            color: "#fff",
            background: "#202630",
            border: "1px solid rgba(255,255,255,0.3)",
            borderRadius: "4px"
        });

        const loadFolderButton = document.createElement("button");
        loadFolderButton.type = "button";
        loadFolderButton.textContent = "Load folder";
        Object.assign(loadFolderButton.style, {
            width: "100%",
            padding: "8px 10px",
            marginTop: "8px",
            color: "#fff",
            background: "#2865a8",
            border: "0",
            borderRadius: "4px",
            cursor: "pointer"
        });

        const mediaStatus = document.createElement("div");
        mediaStatus.setAttribute("role", "status");
        mediaStatus.setAttribute("aria-live", "polite");
        mediaStatus.textContent = mediaCatalog.folders.length > 0
            ? "Choose a folder to load its motions and audio."
            : "No supported motion/audio files found under /res.";
        Object.assign(mediaStatus.style, {
            marginTop: "7px",
            minHeight: "18px",
            opacity: "0.85",
            overflowWrap: "anywhere"
        });

        const getSelectedMediaFolder = (): IMediaFolderEntry | undefined =>
            mediaCatalog.folders.find((entry) => entry.folder === folderSelect.value);

        for (const entry of mediaCatalog.folders) {
            const option = document.createElement("option");
            option.value = entry.folder;
            option.textContent = entry.folder || "/ (res root)";
            folderSelect.appendChild(option);
        }

        loadFolderButton.disabled = mediaCatalog.folders.length === 0;

        let mediaLoadInProgress = false;
        loadFolderButton.addEventListener("click", async () => {
            const selectedFolder = getSelectedMediaFolder();
            if (!selectedFolder || mediaLoadInProgress) return;

            mediaLoadInProgress = true;
            loadFolderButton.disabled = true;
            loadFolderButton.textContent = "Loading folder...";
            mediaStatus.textContent = `Loading media from ${selectedFolder.folder || "/"}...`;

            try {
                const orderedEntries = [...selectedFolder.motions].sort((left, right) => {
                    const lipSyncPattern = /lip[\s_-]*sync|lip|face|facial|表情|リップ|口パク/i;
                    const leftIsLipSync = lipSyncPattern.test(left.name);
                    const rightIsLipSync = lipSyncPattern.test(right.name);
                    return Number(rightIsLipSync) - Number(leftIsLipSync);
                });

                const normalizedFiles = orderedEntries.map((entry) => {
                    const normalizedFile = entry.file.replace(/\\/g, "/");
                    if (
                        normalizedFile.startsWith("/") ||
                        normalizedFile.split("/").some((segment) => segment === "." || segment === "..") ||
                        !/\.(bvmd|vmd)$/i.test(normalizedFile)
                    ) {
                        throw new Error(`Rejected invalid motion path: ${entry.file}`);
                    }
                    return {
                        url: `res/${normalizedFile.split("/").map(encodeURIComponent).join("/")}`,
                        extension: normalizedFile.slice(normalizedFile.lastIndexOf(".")).toLowerCase()
                    };
                });

                const selectedAudio = selectedFolder.audio[0];
                let audioUrl: string | null = null;
                if (selectedAudio) {
                    const normalizedAudio = selectedAudio.file.replace(/\\/g, "/");
                    if (
                        normalizedAudio.startsWith("/") ||
                        normalizedAudio.split("/").some((segment) => segment === "." || segment === "..") ||
                        !/\.(wav|mp3|ogg|m4a|aac|flac)$/i.test(normalizedAudio)
                    ) {
                        throw new Error(`Rejected invalid audio path: ${selectedAudio.file}`);
                    }
                    audioUrl = `res/${normalizedAudio.split("/").map(encodeURIComponent).join("/")}`;
                }

                if (normalizedFiles.length === 0) {
                    throw new Error("This folder does not contain any supported motion files.");
                }

                const bvmdFiles = normalizedFiles.filter((file) => file.extension === ".bvmd");
                const vmdFiles = normalizedFiles.filter((file) => file.extension === ".vmd");
                if (bvmdFiles.length > 0 && vmdFiles.length > 0) {
                    throw new Error("A folder cannot mix BVMD and VMD files when combining motion tracks. Use VMD files together, or one pre-combined BVMD file.");
                }
                if (bvmdFiles.length > 1) {
                    throw new Error("Multiple BVMD files cannot currently be merged. Use separate VMD files for model and lip-sync tracks, or combine them into one BVMD file.");
                }

                const nextAnimation = bvmdFiles.length === 1
                    ? await new BvmdLoader(scene).loadAsync("motion", bvmdFiles[0].url)
                    : await new VmdLoader(scene).loadAsync(
                        "motion",
                        normalizedFiles.map((file) => file.url)
                    );

                activeAnimation = nextAnimation;
                if (activeMmdModel) {
                    const modelAnimationHandle = activeMmdModel.createRuntimeAnimation(nextAnimation);
                    activeMmdModel.setRuntimeAnimation(modelAnimationHandle);
                    // Reset physics from frame zero when a motion is assigned;
                    // seeking does not start playback.
                    await mmdRuntime.seekAnimation(0, true);
                    mmdRuntime.initializeMmdModelPhysics(activeMmdModel);

                    if (!cameraAnimationRegistered) {
                        const cameraAnimationHandle = mmdCamera.createRuntimeAnimation(nextAnimation);
                        mmdCamera.setRuntimeAnimation(cameraAnimationHandle);
                        mmdRuntime.addAnimatable(mmdCamera);
                        cameraAnimationRegistered = true;
                    }
                }

                if (audioUrl) {
                    audioPlayer.source = audioUrl;
                }

                const loadedParts = [
                    `${normalizedFiles.length} motion file(s)`,
                    selectedAudio ? `audio: ${selectedAudio.name}` : "no audio file"
                ];
                mediaStatus.textContent = `Loaded ${loadedParts.join(" and ")}. Press Play when ready.`;
                console.info("[MediaLibrary] Loaded folder media.", {
                    folder: selectedFolder.folder,
                    motions: orderedEntries,
                    audio: selectedAudio ?? null
                });
            } catch (error) {
                console.error("[MediaLibrary] Folder media loading failed.", error);
                mediaStatus.textContent = error instanceof Error
                    ? `Load failed: ${error.message}`
                    : `Load failed: ${String(error)}`;
            } finally {
                mediaLoadInProgress = false;
                loadFolderButton.disabled = false;
                loadFolderButton.textContent = "Load folder";
            }
        });

        mediaSection.append(
            mediaTitle,
            folderSelect,
            loadFolderButton,
            mediaStatus
        );

        modelPanel.appendChild(mediaSection);
        document.body.appendChild(modelPanel);

        return scene;
    }
}
