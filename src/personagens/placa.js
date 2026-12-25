// Etiqueta com o nome, sempre virada para a câmera.
import * as THREE from 'three';
import { textura } from '../comum/formas.js';

export function criarPlaca(nome) {
  const imagem = textura(256, 96, (ctx) => {
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#d93a3a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(8, 8, 240, 80, 40);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#234';
    ctx.font = 'bold 48px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(nome, 128, 51, 210);
  });
  const placa = new THREE.Sprite(new THREE.SpriteMaterial({ map: imagem }));
  placa.scale.set(0.8, 0.3, 1);
  return placa;
}
