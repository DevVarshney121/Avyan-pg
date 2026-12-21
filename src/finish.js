import * as T from "three";

// Blender material names correspond to the original swatches in model/room.py.
const finishes = {
  "553C2D": "#23272b",
  E1B683: "#b09678",
  E5BF91: "#bda486",
  DCA975: "#ac9177",
  F7E6CA: "#dfdace",
  D2D6B9: "#384445",
  AE754B: "#916d50",
  B45733: "#36403f",
  F6C783: "#525a51",
  FFFAEC: "#fff9e9",
  F3EBDB: "#eeede6",
  386353: "#304c3d",
  D9B980: "#b6d389",
  DF8E41: "#a8e771",
  CB6030: "#343938",
  DA7945: "#add676",
  E4AF72: "#b2c897",
  B6DEF1: "#c6e6ee",
  C7704C: "#ede1cb",
  799646: "#7cb65d",
};
export function finish(model) {
  model.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    if (finishes[m.name]) m.color.set(finishes[m.name]);
    if (m.name === "B6DEF1") m.emissive.set("#878270");
    if (m.name === "386353" && o.position.y < 1 && o.position.z < 1) {
      o.material = m.clone();
      o.material.color.set("#536d55");
    }
  });
  const detail = (g, color, x, y, z, glow = false) => {
    const mat = new T.MeshStandardMaterial({ color, roughness: 0.75 });
    if (glow) mat.emissive.set("#ffbc65");
    const o = new T.Mesh(g, mat);
    o.position.set(x, y, z);
    model.add(o);
    return o;
  };
  const box = (x, y, z, w, h, d, c) =>
    detail(new T.BoxGeometry(w, h, d), c, x, y, z);
  const black = "#27282b",
    oak = "#ab8363";
  box(0, -0.252, 0, 4.52, 0.075, 4.12, black);
  box(0, -0.207, 0, 4.61, 0.016, 4.21, "#a2e879");
  for (const side of [-1, 1]) {
    const x = side * 1.46;
    // Pendant lights and desk accessories
    const px = side * 0.88;
    detail(
      new T.CylinderGeometry(0.012, 0.012, 0.72, 12),
      black,
      px,
      2.41,
      -1.43,
    );
    detail(
      new T.CylinderGeometry(0.065, 0.15, 0.19, 24),
      black,
      px,
      2.02,
      -1.43,
    );
    detail(
      new T.SphereGeometry(0.087, 18, 14),
      "#fff3c5",
      px,
      1.935,
      -1.43,
      true,
    );
    const bulb = new T.PointLight(0xffcc80, 1.5, 2.15);
    bulb.position.set(px, 1.86, -1.39);
    model.add(bulb);
    box(x - 0.17, 0.9, 1.49, 0.45, 0.022, 0.29, black);
    box(x - 0.17, 1.05, 1.36, 0.45, 0.3, 0.022, black).rotation.x = -0.14;
    box(x - 0.17, 1.05, 1.376, 0.413, 0.262, 0.009, "#93b5bb").rotation.x =
      -0.14;
    for (let i = 0; i < 5; i++)
      box(x + 0.07 * i - 0.31, 0.924, 1.51, 0.052, 0.006, 0.105, "#4d5157");
  }
  // Floating shelves on the side wall
  for (const y of [1.58, 2.17]) {
    box(-2.06, y, 0.43, 0.28, 0.055, 2.16, oak);
    for (let k = 0; k < 9; k++) {
      const h = 0.23 + 0.035 * (k % 4);
      box(
        -2.06,
        y + 0.028 + h / 2,
        0.13 * k + (y > 2 ? 0.31 : -0.49),
        0.18,
        h,
        0.107,
        [black, oak, "#c8ceae", "#807969"][k % 4],
      );
    }
  }
}
