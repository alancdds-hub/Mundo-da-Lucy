import * as THREE from 'three';
import { textura, sorteador } from '../comum/formas.js';

// Cores e forças de dia e de noite; entre um e outro, mistura.
const DIA = { horizonte: 0xdff1fb, zenite: 0x5aa9e6, ceu: 0xdcefff, chao: 0x6f8f4e, forcaDoCeu: 1.6, sol: 0xfff1d6, forcaDoSol: 1.8 };
const NOITE = { horizonte: 0x33447a, zenite: 0x0c1433, ceu: 0x8ea2e6, chao: 0x26331f, forcaDoCeu: 0.95, sol: 0xb9c8ff, forcaDoSol: 0.6 };
const ESTRELAS = 260;

function criarCeu() {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      horizonte: { value: new THREE.Color(DIA.horizonte) },
      zenite: { value: new THREE.Color(DIA.zenite) },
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

// Estrelas espalhadas na metade de cima, sempre as mesmas, e a lua.
function criarNoite(cena) {
  const sortear = sorteador(1988);
  const pontos = new Float32Array(ESTRELAS * 3);
  for (let i = 0; i < ESTRELAS; i++) {
    const a = sortear() * Math.PI * 2;
    const y = 0.12 + sortear() * 0.88;
    const r = Math.sqrt(1 - y * y);
    pontos.set([Math.cos(a) * r * 190, y * 190, Math.sin(a) * r * 190], i * 3);
  }
  const geometria = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pontos, 3));
  const estrelas = new THREE.Points(geometria, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, fog: false }));
  const lua = new THREE.Mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: 0xfdf6dc, transparent: true, fog: false }));
  lua.position.set(42, 50, -150);
  lua.lookAt(0, 0, 0);
  cena.add(estrelas, lua);
  return (quanto) => {
    estrelas.visible = lua.visible = quanto > 0;
    estrelas.material.opacity = lua.material.opacity = quanto;
  };
}

// Devolve { noite(quanto) }: 0 é dia, 1 é noite.
export function criarCeuChao(cena) {
  const ceu = criarCeu();
  cena.add(ceu);
  cena.fog = new THREE.Fog(DIA.horizonte, 40, 120);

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

  const abobada = new THREE.HemisphereLight(DIA.ceu, DIA.chao, DIA.forcaDoCeu);
  cena.add(abobada);

  // Sol com sombras cobrindo o jardim; os objetos das próximas partes usam castShadow.
  const sol = new THREE.DirectionalLight(DIA.sol, DIA.forcaDoSol);
  sol.position.set(12, 20, 10);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  sol.shadow.normalBias = 0.09; // evita riscos de sombra em superfícies curvas
  Object.assign(sol.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 60 });
  cena.add(sol);

  const mostrarEstrelas = criarNoite(cena);
  const b = new THREE.Color();
  const cor = (alvo, nome, quanto) => alvo.set(DIA[nome]).lerp(b.set(NOITE[nome]), quanto);
  const forca = (nome, quanto) => DIA[nome] + (NOITE[nome] - DIA[nome]) * quanto;

  // O sol vira lua sem sair do lugar: a sombra, que é desenhada uma vez só, continua certa.
  function noite(quanto) {
    cor(ceu.material.uniforms.horizonte.value, 'horizonte', quanto);
    cor(ceu.material.uniforms.zenite.value, 'zenite', quanto);
    cor(cena.fog.color, 'horizonte', quanto);
    cor(abobada.color, 'ceu', quanto);
    cor(abobada.groundColor, 'chao', quanto);
    cor(sol.color, 'sol', quanto);
    abobada.intensity = forca('forcaDoCeu', quanto);
    sol.intensity = forca('forcaDoSol', quanto);
    mostrarEstrelas(quanto);
  }
  noite(0);
  return { noite };
}
