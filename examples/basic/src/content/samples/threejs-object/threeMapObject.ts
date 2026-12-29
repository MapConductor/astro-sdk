/**
 * The React / Vue examples' ThreeMapObject: a rotating three.js object drawn
 * over the map, kept on a coordinate with the map's projection. Imported by
 * the page's script.ts only (three is an npm package).
 */
import * as THREE from 'three';
import type {
  GeoPointInterface,
  MapDesignTypeInterface,
  MapViewStateInterface,
  Offset,
} from '@mapconductor/js-sdk-core';

/** Appends the three.js canvas over the map; returns its teardown (null: no map yet). */
export function mountThreeMapObject(
  mapViewState: MapViewStateInterface<MapDesignTypeInterface<unknown>>,
  position: GeoPointInterface,
): (() => void) | null {
  const holder = mapViewState.getMapViewHolder();
  if (!holder) return null;

  // Render into the frame `toScreenOffset` reports in: the outer viewport (the
  // map's parent), not the map itself (HERE renders into a 200% inner plane).
  const mapView = holder.mapView as HTMLElement;
  const overlayHost = (mapView.parentElement as HTMLElement | null) ?? mapView;

  // Leaflet's toScreenOffset is in its inner plane; it has toOuterScreenOffset for this.
  const projectToOuter = (pos: GeoPointInterface): Offset | Promise<Offset | null> | null => {
    const outerProject = (holder as { toOuterScreenOffset?: (p: GeoPointInterface) => Offset }).toOuterScreenOffset;
    return outerProject ? outerProject.call(holder, pos) : holder.toScreenOffset(pos);
  };

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, 1, 1, 0, 0.1, 1000);
  camera.position.z = 200;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.domElement.className = 'three-map-overlay';
  // Over the map, the same size, letting the map take the pointer.
  Object.assign(renderer.domElement.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '1' });
  overlayHost.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 1.8));
  const light = new THREE.DirectionalLight(0xffffff, 2.5);
  light.position.set(-40, 80, 120);
  scene.add(light);

  const object = new THREE.Group();
  const pedestalMaterial = new THREE.MeshStandardMaterial({ color: 0x1d4ed8 });
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(4, 7, 30, 24), pedestalMaterial);
  pedestal.position.y = 15;
  object.add(pedestal);

  const knotMaterial = new THREE.MeshStandardMaterial({ color: 0xf97316, metalness: 0.35, roughness: 0.25 });
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(13, 4, 72, 12), knotMaterial);
  knot.position.y = 48;
  object.add(knot);
  scene.add(object);

  let width = 1;
  let height = 1;
  const resize = () => {
    width = Math.max(overlayHost.clientWidth, 1);
    height = Math.max(overlayHost.clientHeight, 1);
    renderer.setSize(width, height, false);
    camera.left = 0;
    camera.right = width;
    camera.top = height;
    camera.bottom = 0;
    camera.updateProjectionMatrix();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(overlayHost);
  resize();

  let disposed = false;
  let frame = 0;
  let projectionPending = false;
  const applyOffset = (offset: Offset | null) => {
    if (!offset || disposed) {
      object.visible = false;
      return;
    }
    object.visible = true;
    object.position.set(offset.x, height - offset.y, 0);
  };
  const animate = () => {
    knot.rotation.x += 0.012;
    knot.rotation.y += 0.018;
    const projected = projectToOuter(position);
    if (projected instanceof Promise) {
      if (!projectionPending) {
        projectionPending = true;
        void projected.then(applyOffset).finally(() => { projectionPending = false; });
      }
    } else {
      applyOffset(projected);
    }
    renderer.render(scene, camera);
    frame = requestAnimationFrame(animate);
  };
  animate();

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    renderer.domElement.remove();
    pedestal.geometry.dispose();
    pedestalMaterial.dispose();
    knot.geometry.dispose();
    knotMaterial.dispose();
    renderer.dispose();
  };
}
