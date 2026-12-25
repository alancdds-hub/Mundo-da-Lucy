// Copia as bibliotecas de testes/node_modules para vendor/, com as licenças. Uso: cd testes && npm i && node vendor.mjs
// Trocar de versão: mudar em testes/package.json, npm i, rodar isto, node csp.mjs e todos os testes.
import fs from 'node:fs';
import path from 'node:path';

const DE = path.join(import.meta.dirname, 'node_modules');
const PARA = path.join(import.meta.dirname, '..', 'vendor');
const ARQUIVOS = {
  'three/build/three.module.min.js': 'three/three.module.min.js',
  'three/examples/jsm/loaders/GLTFLoader.js': 'three/addons/loaders/GLTFLoader.js',
  'three/examples/jsm/utils/BufferGeometryUtils.js': 'three/addons/utils/BufferGeometryUtils.js',
  'three/LICENSE': 'three/LICENSE',
  '@pixiv/three-vrm/lib/three-vrm.module.min.js': 'three-vrm.module.min.js',
  '@pixiv/three-vrm/LICENSE': 'three-vrm.LICENSE',
};
for (const [de, para] of Object.entries(ARQUIVOS)) {
  const destino = path.join(PARA, para);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.copyFileSync(path.join(DE, de), destino);
  console.log(`vendor/${para} (${Math.round(fs.statSync(destino).size / 1024)} KB)`);
}
