export function polishGem(material, center) {
  const internalLight = center ? `
    vec3 bounce = inverseTransformDirection(refract(-normalize(vViewPosition), normal, 0.414), viewMatrix);
    float flash = pow(max(dot(bounce, normalize(vec3(-.36,-.9,-.24))), 0.), 22.);
    vec2 oval = gemPosition.xz * vec2(1.28, 1.);
    float angle = atan(oval.y, oval.x);
    float sector = floor((angle + 3.14159) * 2.54648);
    float spoke = (sector + .5) / 2.54648 - 3.14159;
    float tier = step(.35, length(oval)) + step(.68, length(oval));
    vec3 pavilion = normalize(vec3(cos(spoke)*(.4+.16*tier), 1., sin(spoke)*(.4+.16*tier)));
    vec3 internalRay = reflect(bounce, pavilion);
    float returnLight = pow(max(dot(internalRay, normalize(vec3(.38,.84,.38))),0.), 12.);
    float contrast = .56 + .085 * cos(sector * 2.4 + tier * 2.1);
    // Simulate light returning through the cut without sampling the metal behind it.
    float windowLight = smoothstep(-.35, .92, internalRay.y);
    vec3 clearPink = mix(vec3(.065,.006,.018), vec3(.51,.16,.23), windowLight);
    outgoingLight = mix(clearPink * (contrast + .40), outgoingLight, .77);
    float deepReturn = pow(max(dot(internalRay, normalize(vec3(-.54,.72,-.44))),0.), 31.);
    float dispersion = pow(max(dot(internalRay, normalize(vec3(.56,.82,.12))),0.), 65.);
    outgoingLight += vec3(1.,.35,.48) * returnLight * .23;
    outgoingLight += vec3(.92,.59,.78) * deepReturn * .45;
    outgoingLight += vec3(.61,.67,1.) * dispersion * .26;
    outgoingLight += flash * vec3(1.,.24,.48) * .85;
  ` : '';
  material.onBeforeCompile = shader => {
    if (center) {
      shader.vertexShader = 'varying vec3 gemPosition;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\ngemPosition = position;'
      );
      shader.fragmentShader = 'varying vec3 gemPosition;\n' + shader.fragmentShader;
    }
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 facetRay = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix);
      float key = pow(max(dot(facetRay, normalize(vec3(.6,.8,.45))),0.), 65.);
      float rim = pow(max(dot(facetRay, normalize(vec3(-.8,.3,-.55))),0.), 100.);
      float fill = pow(max(dot(facetRay, normalize(vec3(.1,-.4,.9))),0.), 85.);
      outgoingLight += key * vec3(1.,.94,.88) * 2.1 + rim * vec3(.72,.85,1.) * 1.85;
      outgoingLight += fill * vec3(1.,.79,.95) * 1.5;
      ${internalLight}
      #include <opaque_fragment>
    `);
  };
  material.customProgramCacheKey = () => center ? 'oval-facet-light' : 'pave-facet-light';
}
