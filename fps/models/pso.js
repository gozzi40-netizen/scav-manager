import * as T from "../vendor/three.module.min.js";

export function mountScope(gun) {
  const optic = new T.Group();
  optic.name = "PSO";
  optic.position.set(0, .146, -.09);
  gun.add(optic);
  const steel = new T.MeshStandardMaterial({color:0x444942, roughness:.58});
  const rubber = new T.MeshStandardMaterial({color:0x191c1b});
  const glass = new T.MeshStandardMaterial({color:0x254652, emissive:0x102833});
  function add(shape, mat, y, z, axial = false) {
    const mesh = new T.Mesh(shape, mat);
    if (axial) mesh.rotation.x = Math.PI/2;
    mesh.position.set(0,y,z);
    optic.add(mesh);
  }
  const tube = (r,len,z,mat) => add(new T.CylinderGeometry(r,r,len,16),mat,0,z,true);
  tube(.023,.22,0,steel);
  tube(.036,.073,-.123,rubber);
  tube(.033,.064,.11,rubber);
  tube(.027,.003,.143,glass);
  for (const z of [-.055,.052]) {
    tube(.028,.017,z,rubber);
    add(new T.BoxGeometry(.028,.066,.017),steel,-.049,z);
  }
  add(new T.CylinderGeometry(.019,.019,.025,12),steel,.029,0);
  add(new T.CylinderGeometry(.021,.021,.011,12),rubber,.043,0);
}
