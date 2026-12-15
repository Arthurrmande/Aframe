import AFRAME from "aframe";

AFRAME.registerComponent("crt-power", {
  init() {
    this.off = new AFRAME.THREE.MeshStandardMaterial({
      color: 0x032d30,
      roughness: 0.68,
    });
    this.screens = [];
    this.collect = () => {
      this.restore();
      this.el.getObject3D("mesh")?.traverse((mesh) => {
        if (mesh.isMesh && mesh.userData.crtFrames) {
          this.screens.push({ mesh, lit: mesh.material });
        }
      });
      this.start = undefined;
      this.tick(0);
      this.start = undefined;
    };
    this.el.addEventListener("model-loaded", this.collect);
    this.collect();
  },

  tick(time) {
    this.start ??= time;
    const frame = Math.floor(((time - this.start) % 20000) * 0.03 + 1e-8);
    if (frame === this.frame) return;
    this.frame = frame;
    for (const { mesh, lit } of this.screens) {
      let on = mesh.userData.crtOn;
      for (const change of mesh.userData.crtFrames) {
        if (change > frame) break;
        on = !on;
      }
      mesh.material = on ? lit : this.off;
    }
  },

  restore() {
    for (const { mesh, lit } of this.screens) mesh.material = lit;
    this.screens.length = 0;
    this.frame = undefined;
  },

  remove() {
    this.el.removeEventListener("model-loaded", this.collect);
    this.restore();
    this.off.dispose();
  },
});
