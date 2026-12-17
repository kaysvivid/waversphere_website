document.addEventListener("DOMContentLoaded", () => { //DOMContentLoaded wartet bis HTML syncrhonisiert ist und nicht ob Elemente geladet sind
    const introSection = document.querySelector(".intro");
    const angryFrames = document.querySelectorAll(".angry");
    const totalFrames = angryFrames.length; //alle bilder sind unter angry, is einfacher unbd zu spät gemerkt um es zu ändern

    function updateAnimationOnScroll() {

        const rect = introSection.getBoundingClientRect(); //damit das intro auch am anfang anfängt mit pixel
        
        const scrolledPixels = -rect.top; //wenn rect.top negativ ist, hat die animaton angefangen und es wurde in intro reigescrolled

        const maxScrollPixels = introSection.offsetHeight - window.innerHeight; //Gesamthöhe - Bildschirmhöhe

        if (scrolledPixels >= 0 && scrolledPixels <= maxScrollPixels) { //guckt ob noch gezählt werden muss; inwiefern die animierten frames nötig sind
            
            const pixelsPerFrame = maxScrollPixels / totalFrames; // wieviel pixel pro bild
            
            let currentIndex = Math.floor(scrolledPixels / pixelsPerFrame);

            if (currentIndex >= totalFrames) {
                currentIndex = totalFrames - 1; //damit es nicht unendlich scrolled
            }

            angryFrames.forEach((frame, index) => {

                if (index === currentIndex) {
                    frame.classList.add("active");

                } else {
                    frame.classList.remove("active");
                }
            });
        }
    }

    window.addEventListener("scroll", () => {
    window.requestAnimationFrame(updateAnimationOnScroll); //durch requestAnimationsframe kommen 60fps apparently
    });

    updateAnimationOnScroll();
});


//3D Modell reinladen mit rheejs
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

const scene = new THREE.Scene();
const scene2 = new THREE.Scene();
const scene3 = new THREE.Scene();
const canvas = document.getElementById ('canvas');
const renderer = new THREE.WebGLRenderer({antialias : true, canvas: canvas});
const unorderedlist = document.getElementById ('unorderedlist');
const updateListe = [scene, scene2, scene3];

import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { update } from 'three/examples/jsm/libs/tween.module.js';
import Background from 'three/src/renderers/common/Background.js';
import { backgroundIntensity, ceil, Loop } from 'three/tsl';

const loader = new GLTFLoader();

loader.load( '/3DRaum.glb', function ( gltf ) {
  scene.add( gltf.scene );  
  scene.background = new THREE.Color( 0x111111 );
}, undefined, function ( error ) {
  console.error( error );
} );

const fov = 45;
const aspect = window.innerWidth / window.innerHeight;  // the canvas default
const near = 0.1;
const far = 1000;
const camera = new THREE.PerspectiveCamera(fov, aspect, near, far);
camera.position.set(23, 15, -19);
camera.rotation.y += 8.9;


const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 5, 0); 
const ambientcolor = 0xFFFFFF;
const ambientintensity = 3.5;
const ambientlight = new THREE.AmbientLight(ambientcolor, ambientintensity);
scene.add(ambientlight);

const ambientlight2 = new THREE.AmbientLight(ambientcolor, ambientintensity);
scene2.add(ambientlight2);

const ambientlight3 = new THREE.AmbientLight(ambientcolor, ambientintensity);
scene3.add(ambientlight3);

class ColorGUIHelper {
  constructor(object, prop) {
    this.object = object;
    this.prop = prop;
  }
  get value() {
    return '#' + this.object[this.prop].getHexString();
  }
  set value(hexString) {
    this.object[this.prop].set(hexString);
  }
}

