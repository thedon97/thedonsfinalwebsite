// Physically based cut-gem shading for the CAD ring viewer.
//
// Why this exists: MeshPhysicalMaterial "transmission" refracts the rendered
// scene behind the stone, so the gold claws showed straight through the oval.
// A cut diamond is a convex solid, so we can instead trace each light path
// *inside the stone's own CAD facets* analytically: refract in through the
// facet the eye sees, bounce off the inner facets (total internal reflection
// does most of the work at diamond's IOR of 2.417), and only sample the studio
// lighting when the ray finally escapes. Nothing behind the stone is ever
// sampled, so the prongs cannot appear through it, and the flashes come from
// the real facet layout as the ring turns.
import * as THREE from 'three';

const DIAMOND_IOR = 2.417;

// Collapse the mesh's triangles into the stone's facet planes (outward normal, offset).
// Near-coplanar triangles merge; the outermost offset is kept so the hull stays conservative.
export function extractFacetPlanes(geometry, {cosTolerance = 0.9999, maxPlanes = 96} = {}) {
  const position = geometry.getAttribute('position');
  const index = geometry.getIndex();
  const centre = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) centre.add(new THREE.Vector3().fromBufferAttribute(position, i));
  centre.divideScalar(position.count);
  const triCount = (index ? index.count : position.count) / 3;
  const vertex = n => new THREE.Vector3().fromBufferAttribute(position, index ? index.getX(n) : n);
  const planes = [];
  for (let t = 0; t < triCount; t++) {
    const a = vertex(t * 3), b = vertex(t * 3 + 1), c = vertex(t * 3 + 2);
    const normal = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a));
    const area = normal.length();
    if (area < 1e-10) continue;
    normal.divideScalar(area);
    let offset = normal.dot(a);
    if (offset - normal.dot(centre) < 0) { normal.negate(); offset = -offset; }
    const match = planes.find(p => p.normal.dot(normal) > cosTolerance);
    if (match) {
      match.weight += area;
      match.offset = Math.max(match.offset, offset);
    } else {
      planes.push({normal, offset, weight: area});
    }
  }
  // Keep the largest facets if a tessellated girdle produces more planes than the shader allows.
  planes.sort((p, q) => q.weight - p.weight);
  return planes.slice(0, maxPlanes).map(p => new THREE.Vector4(p.normal.x, p.normal.y, p.normal.z, p.offset));
}

// A dark jeweller's light box: a few hard, bright panels on near-black.
// Contrast between bright panels and darkness is what reads as "sparkle".
export function buildGemEnvironment(renderer, size = 256) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0c0a08);
  const panel = (position, [w, h], intensity, tint = 0xffffff) => {
    const colour = new THREE.Color(tint).multiplyScalar(intensity);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: colour, side: THREE.DoubleSide}));
    mesh.position.set(...position);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  };
  // Overhead softboxes (main table light), side strips (pavilion return), small hard spots (fire).
  panel([0, 7, 0], [3.2, 3.2], 7);
  panel([4.5, 5, 3], [1.1, 4.5], 9, 0xfff1dc);
  panel([-4.5, 4.5, 2], [1, 4], 7, 0xe8efff);
  panel([2, 4, -5], [3, .8], 6);
  panel([-3, 3, -4], [.9, 3], 5, 0xffe7c4);
  panel([6, 1, -1], [.6, 2.6], 6);
  panel([-6, 1.5, -2], [.6, 2.6], 6);
  panel([0, 2, 6.5], [4, .5], 4, 0xfff4e6);
  for (const [x, y, z] of [[3, 6, -2], [-2, 6, 3], [5, 3, 4], [-5, 5, -3], [1, 5, 5], [-4, 6, 0], [4, 6.5, -3.5]]) panel([x, y, z], [.22, .22], 30);
  // Warm floor bounce so the pavilion never reads as dead black.
  const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 48), new THREE.MeshBasicMaterial({color: new THREE.Color(0x3a2c1c).multiplyScalar(.6)}));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -4;
  scene.add(floor);
  const target = new THREE.WebGLCubeRenderTarget(size, {type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter});
  const camera = new THREE.CubeCamera(.1, 50, target);
  camera.update(renderer, scene);
  scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
  return target;
}

/**
 * @param planes      Vector4[] from extractFacetPlanes (object space)
 * @param envMap      cube texture from buildGemEnvironment
 * @param absorption  Beer–Lambert coefficients per object-space unit (RGB). Zero = colourless.
 * @param bounces     internal bounces traced (6 for a centre stone, 3 for small pavé)
 */
export function createGemMaterial({planes, envMap, absorption = new THREE.Vector3(), bounces = 6, maxPlanes = 96, dispersion = .018, exposure = 1, obstruction = .85, envLod = 0, fill = 0}) {
  const padded = Array.from({length: maxPlanes}, (_, i) => planes[i] ?? new THREE.Vector4(0, 0, 0, -1e6));
  const material = new THREE.ShaderMaterial({
    defines: {MAX_PLANES: maxPlanes, BOUNCES: bounces},
    uniforms: {
      planes: {value: padded},
      planeCount: {value: Math.min(planes.length, maxPlanes)},
      envMap: {value: envMap},
      inverseModel: {value: new THREE.Matrix4()},
      absorption: {value: absorption},
      ior: {value: DIAMOND_IOR},
      dispersion: {value: dispersion},
      exposure: {value: exposure},
      obstruction: {value: obstruction},
      envLod: {value: envLod},
      fill: {value: fill},
    },
    vertexShader: /* glsl */`
      varying vec3 vLocal;
      void main() {
        vLocal = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform vec4 planes[MAX_PLANES];
      uniform int planeCount;
      uniform samplerCube envMap;
      uniform mat4 inverseModel;
      uniform mat4 modelMatrix;   // supplied by three.js; declared here for the fragment stage
      uniform vec3 absorption;
      uniform float ior, dispersion, exposure, obstruction, envLod, fill;
      varying vec3 vLocal;

      // Light arriving from straight behind the viewer is blocked by the viewer's own head.
      // That dark "obstruction" pattern is what gives a real diamond its contrast; without it
      // every exit ray finds a light and the stone reads flat and pastel.
      vec3 env(vec3 localDir) {
        vec3 w = normalize(mat3(modelMatrix) * localDir);
        vec3 toViewer = normalize(cameraPosition - modelMatrix[3].xyz);
        float head = smoothstep(0.72, 0.95, dot(w, toViewer));
        // Explicit LOD (0 for the centre stone): ray directions jump between facets, so automatic mip selection
        // would pick a blurred level and average every light into a flat pastel. Tiny pavé stones
        // cover a few pixels each, so a softer level is the correct pixel average for them.
        vec3 light = envLod < 0.0 ? texture(envMap, w).rgb : textureLod(envMap, w, envLod).rgb;
        // fill: soft white light-box surround (used for white pavé so it reads bright and white)
        light += vec3(fill);
        return light * (1.0 - obstruction * head);
      }
      float fresnel(float cosTheta, float f0) {
        return f0 + (1.0 - f0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
      }
      // Facet the eye is looking at: the plane this fragment lies on.
      vec3 entryNormal(vec3 p) {
        float best = -1e9; vec3 n = vec3(0.0, 1.0, 0.0);
        for (int i = 0; i < MAX_PLANES; i++) {
          if (i >= planeCount) break;
          float s = dot(planes[i].xyz, p) - planes[i].w;
          if (s > best) { best = s; n = planes[i].xyz; }
        }
        return n;
      }
      // Exit facet for a ray travelling inside the convex stone.
      float exitFacet(vec3 p, vec3 d, out vec3 n) {
        float tMin = 1e9; n = -d;
        for (int i = 0; i < MAX_PLANES; i++) {
          if (i >= planeCount) break;
          float dn = dot(planes[i].xyz, d);
          if (dn > 1e-5) {
            float t = (planes[i].w - dot(planes[i].xyz, p)) / dn;
            if (t > 1e-5 && t < tMin) { tMin = t; n = planes[i].xyz; }
          }
        }
        return tMin < 1e8 ? tMin : 0.0;
      }

      void main() {
        float f0 = pow((ior - 1.0) / (ior + 1.0), 2.0);
        vec3 eye = (inverseModel * vec4(cameraPosition, 1.0)).xyz;
        vec3 d = normalize(vLocal - eye);
        vec3 n = entryNormal(vLocal);
        float cosIn = clamp(-dot(d, n), 0.0, 1.0);
        float fIn = fresnel(cosIn, f0);

        vec3 colour = env(reflect(d, n)) * fIn;          // crown surface reflection
        vec3 throughput = vec3(1.0 - fIn);
        vec3 p = vLocal;
        d = refract(d, n, 1.0 / ior);

        for (int b = 0; b < BOUNCES; b++) {
          vec3 facet;
          float t = exitFacet(p, d, facet);
          p += d * t;
          throughput *= exp(-absorption * t);              // body colour deepens with path length
          float cosOut = dot(d, facet);
          // Escape where the angle allows; split by wavelength for fire.
          vec3 outG = refract(d, -facet, ior);
          if (dot(outG, outG) > 0.0) {
            float fOut = fresnel(cosOut, f0);
            vec3 outR = refract(d, -facet, ior - dispersion);
            vec3 outB = refract(d, -facet, ior + dispersion);
            vec3 escaped = vec3(
              dot(outR, outR) > 0.0 ? env(outR).r : 0.0,
              env(outG).g,
              dot(outB, outB) > 0.0 ? env(outB).b : 0.0);
            colour += throughput * (1.0 - fOut) * escaped;
            throughput *= fOut;
          }
          d = reflect(d, facet);                            // total / partial internal reflection
        }
        colour += throughput * env(d) * 0.15;               // residual light after the last traced bounce

        gl_FragColor = vec4(colour * exposure, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  material.onBeforeRender = (renderer, scene, camera, geometry, object) => {
    material.uniforms.inverseModel.value.copy(object.matrixWorld).invert();
  };
  return material;
}
