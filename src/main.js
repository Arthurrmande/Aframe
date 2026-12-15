// src/main.js
import AFRAME from "aframe";
import "./style.css";
import "aframe-extras";
import "./crt-power.js";

const THREE = AFRAME.THREE;

// Écran d'accueil
window.addEventListener("DOMContentLoaded", () => {
  const ecran = document.getElementById("ecran-entree");
  const bouton = document.getElementById("btn-entrer");

  bouton.addEventListener("click", () => {
    ecran.style.opacity = "0";
    setTimeout(() => ecran.remove(), 1000);

    const scene = document.querySelector("a-scene");

    if (
      scene.audioListener &&
      scene.audioListener.context.state === "suspended"
    ) {
      scene.audioListener.context.resume();
    }

    document.querySelectorAll("[sound]").forEach((el) => {
      const comp = el.components.sound;
      if (comp && comp.data.autoplay && !comp.isPlaying) {
        comp.playSound();
      }
    });
  });
});

// Détection de proximité
AFRAME.registerComponent("proximite", {
  schema: {
    distance: { type: "number", default: 4 }
  },

  init() {
    this.ouvert = false;
    this.visiteur = new THREE.Vector3();
    this.centre = new THREE.Vector3();
  },

  tick() {
    const camera = this.el.sceneEl.camera;
    const pileTV = document.querySelector("#pile-tv");

    if (!camera || !pileTV) return;

    camera.getWorldPosition(this.visiteur);
    this.el.object3D.getWorldPosition(this.centre);

    // Calcul de la distance horizontale
    const distance = Math.hypot(
      this.visiteur.x - this.centre.x,
      this.visiteur.z - this.centre.z
    );

    // Lorsque le visiteur se rapproche
    if (distance < this.data.distance && !this.ouvert) {
      this.ouvert = true;

      // Ouvrir les bibliothèques
      this.el.querySelectorAll(".bibliotheque").forEach(el => {
        el.emit("ouvrir");
      });

      // Démarrer la rotation des TV
      pileTV.emit("ouvrir");
    }

    // Lorsque le visiteur s'éloigne
    if (distance > this.data.distance + 1 && this.ouvert) {
      this.ouvert = false;

      // Fermer les bibliothèques
      this.el.querySelectorAll(".bibliotheque").forEach(el => {
        el.emit("fermer");
      });

      // Arrêter la rotation des TV
      pileTV.emit("fermer");
    }
  }
});