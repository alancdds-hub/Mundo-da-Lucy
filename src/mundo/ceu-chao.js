import * as THREE from 'three';
import { textura } from '../comum/formas.js';

const COR_HORIZONTE = 0xdff1fb;
const COR_ZENITE = 0x5aa9e6;

function criarCeu() {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      horizonte: { value: new THREE.Color(COR_HORIZONTE) },
      zenite: { value: new THREE.Color(COR_ZENITE) },
    },
    vertexShader: `
      varying vec3 direcao;
      void main() {
        direcao = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 horizonte;
      uniform vec3 zenite;
      varying vec3 direcao;
      void main() {
        float t = pow(max(direcao.y, 0.0), 0.6);
        gl_FragColor = vec4(mix(horizonte, zenite, t), 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  return new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), material);
}

// Textura gerada em código (sem arquivo de imagem): verde com pintas.
function texturaGrama() {
  const grama = textura(256, 256, (ctx) => {
    ctx.fillStyle = '#7cc456';
    ctx.fillRect(0, 0, 256, 256);
    const tons = ['#72b94d', '#86cd60', '#6db04a', '#90d36a'];
    for (let i = 0; i < 2600; i++) {
      ctx.fillStyle = tons[i % tons.length];
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 4);
    }
  });
  grama.wrapS = grama.wrapT = THREE.RepeatWrapping;
  grama.anisotropy = 8;
  return grama;
}

export function criarCeuChao(cena) {
  cena.add(criarCeu());
  cena.fog = new THREE.Fog(COR_HORIZONTE, 40, 120);

  // O jardim é 30 x 30; o gramado segue além da cerca até sumir na névoa.
  const grama = texturaGrama();
  grama.repeat.set(100, 100);
  const gramado = new THREE.Mesh(
    new THREE.PlaneGeometry(300, 300),
    new THREE.MeshLambertMaterial({ map: grama })
  );
  gramado.rotation.x = -Math.PI / 2;
  gramado.receiveShadow = true;
  cena.add(gramado);

  cena.add(new THREE.HemisphereLight(0xdcefff, 0x6f8f4e, 1.6));

  // Sol com sombras cobrindo o jardim; os objetos das próximas partes usam castShadow.
  const sol = new THREE.DirectionalLight(0xfff1d6, 1.8);
  sol.position.set(12, 20, 10);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  sol.shadow.normalBias = 0.09; // evita riscos de sombra em superfícies curvas
  Object.assign(sol.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 60 });
  cena.add(sol);
}
