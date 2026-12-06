import * as THREE from 'three';

export function buildVerde(gold, diamond, green) {
  const ring = new THREE.Group();
  const band = new THREE.Mesh(new THREE.TorusGeometry(.96,.083,18,88), gold);
  band.position.y = -.30;
  ring.add(band);
  const cut = new THREE.LatheGeometry([
    new THREE.Vector2(0,-.34), new THREE.Vector2(.22,-.21),
    new THREE.Vector2(.45,0), new THREE.Vector2(.45,.027),
    new THREE.Vector2(.32,.16), new THREE.Vector2(0,.16)
  ], 16);
  function stone(material,x,y,z,width,length,depth) {
    const jewel = new THREE.Mesh(cut,material);
    jewel.scale.set(width,depth,length);
    jewel.position.set(x,y,z);
    ring.add(jewel);
  }
  stone(green,0,.87,0,1,1.48,1);
  const clawGeometry = new THREE.SphereGeometry(1,16,12);
  function claw(x,y,z,size,angle) {
    const pin = new THREE.Mesh(clawGeometry,gold);
    pin.position.set(x,y,z);
    pin.scale.set(size,size*1.8,size*.78);
    pin.rotation.z = angle;
    ring.add(pin);
  }
  for (const side of [-1,1]) {
    for (const front of [-1,1]) claw(side*.32,.83,front*.45,.06,side*-.48);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(1,20,12),gold);
    shoulder.position.set(side*.60,.60,0);
    shoulder.scale.set(.39,.11,.19);
    shoulder.rotation.z = side*-.48;
    ring.add(shoulder);
    for (const [x,z,size] of [[.49,.16,.31],[.51,-.16,.37],[.70,.10,.26],[.70,-.10,.27],[.87,0,.19]]) {
      stone(diamond,side*x,.79-(x-.49)*.48,z,size,size,size);
      for (const edge of [-1,1]) claw(side*x,.76-(x-.49)*.48,z+edge*size*.42,.025,0);
    }
  }
  return ring;
}
