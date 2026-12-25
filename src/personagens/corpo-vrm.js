import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';
import { limitar, suavizar } from '../comum/numeros.js';

// Nome da expressão no projeto → nome no padrão VRM 1.0.
const EXPRESSOES = { feliz: 'happy', triste: 'sad', surpresa: 'surprised', pensando: 'relaxed', brava: 'angry' };

// Grupo preso a um osso real, alinhado com o corpo parado e em metros: é onde os acessórios encaixam.
function criarApoio(vrm, nomeDoOsso) {
  const osso = vrm.humanoid.getRawBoneNode(nomeDoOsso);
  if (!osso) return null;
  const apoio = new THREE.Group();
  apoio.quaternion.copy(osso.getWorldQuaternion(new THREE.Quaternion()).invert());
  apoio.scale.setScalar(1 / osso.getWorldScale(new THREE.Vector3()).x);
  osso.add(apoio);
  return apoio;
}

// Contrato "Corpo" de docs/CONTRATOS.md. Só aceita VRM 1.0.
export async function criarCorpoVrm({ url, altura, progresso }) {
  const carregador = new GLTFLoader();
  carregador.register((leitor) => new VRMLoaderPlugin(leitor));
  const gltf = await carregador.loadAsync(url, progresso);
  const vrm = gltf.userData.vrm;
  if (vrm?.meta?.metaVersion !== '1') throw new Error('O modelo precisa ser VRM 1.0');
  VRMUtils.removeUnnecessaryVertices(gltf.scene);
  VRMUtils.combineSkeletons(gltf.scene);
  vrm.scene.traverse((o) => { if (o.isMesh) o.frustumCulled = false; }); // a animação sai da caixa calculada

  const raiz = new THREE.Group();
  raiz.add(vrm.scene);
  vrm.scene.scale.multiplyScalar(altura / new THREE.Box3().setFromObject(vrm.scene).max.y);
  raiz.updateMatrixWorld(true);
  const apoios = { cabeca: criarApoio(vrm, 'head'), cintura: criarApoio(vrm, 'hips') };

  const alvoDosOlhos = new THREE.Object3D();
  raiz.add(alvoDosOlhos);
  if (vrm.lookAt) vrm.lookAt.target = alvoDosOlhos;

  const girar = (osso, x, y, z) => vrm.humanoid.getNormalizedBoneNode(osso)?.rotation.set(x, y, z);
  const rosto = (nome, forca) => vrm.expressionManager?.setValue(nome, forca);
  const p = new THREE.Vector3();
  let tempo = 0, fase = 0, velocidade = 0, balanco = 0;
  let ponto = null, giroY = 0, giroX = 0;
  let falando = false, aceno = 0, braco = 0;

  function atualizar(segundos) {
    const dt = Math.min(segundos, 0.05); // passo grande faz o cabelo explodir
    tempo += dt;
    fase += velocidade * dt * 4.2;
    balanco = suavizar(balanco, limitar(velocidade / 3, 0, 1), 10, dt);
    const passo = Math.sin(fase) * 0.6 * balanco;

    girar('leftUpperLeg', passo, 0, 0);
    girar('rightUpperLeg', -passo, 0, 0);
    girar('leftLowerLeg', Math.max(0, -passo) * 1.2, 0, 0);
    girar('rightLowerLeg', Math.max(0, passo) * 1.2, 0, 0);
    girar('chest', Math.sin(tempo * 1.8) * 0.02, 0, 0); // respiração

    // Braços: 1,25 rad traz da posição em T para junto do corpo.
    aceno = Math.max(0, aceno - dt);
    braco = suavizar(braco, aceno > 0 ? 1 : 0, 10, dt);
    girar('leftUpperArm', -passo, 0, -1.25);
    girar('rightUpperArm', passo * (1 - braco), 0, 1.25 - 1.8 * braco);
    girar('rightLowerArm', 0, 0, (-1.1 + Math.sin(tempo * 12) * 0.35) * braco);

    // Cabeça e olhos seguem o ponto; o pescoço faz 40% do giro.
    let alvoY = 0, alvoX = 0;
    if (ponto) {
      raiz.worldToLocal(p.copy(ponto));
      alvoY = limitar(Math.atan2(p.x, p.z), -1.1, 1.1);
      alvoX = limitar(-Math.atan2(p.y - altura * 0.92, Math.hypot(p.x, p.z)), -0.5, 0.5);
    } else p.set(0, altura * 0.92, 2);
    alvoDosOlhos.position.copy(p);
    giroY = suavizar(giroY, alvoY, 6, dt);
    giroX = suavizar(giroX, alvoX, 6, dt);
    girar('neck', giroX * 0.4, giroY * 0.4, 0);
    girar('head', giroX * 0.6, giroY * 0.6, 0);

    rosto('aa', falando ? Math.abs(Math.sin(tempo * 11)) * 0.7 : 0);
    rosto('blink', tempo % 3.7 < 0.12 ? 1 : 0);
    vrm.update(dt);
  }

  return {
    raiz, altura, apoios, atualizar,
    andar(v) { velocidade = v; },
    olharPara(q) { ponto = q; },
    falar(ativo) { falando = ativo; },
    gesto(nome) { if (nome === 'acenar') aceno = 1.8; },
    expressao(nome, forca = 1) {
      for (const [nosso, deles] of Object.entries(EXPRESSOES)) rosto(deles, nosso === nome ? forca : 0);
    },
    // Chamar depois de mudar o corpo de lugar de uma vez, senão o cabelo voa.
    assentar() { raiz.updateMatrixWorld(true); vrm.springBoneManager?.reset(); },
    descartar() { raiz.removeFromParent(); VRMUtils.deepDispose(vrm.scene); },
  };
}
