// Etiqueta com o nome, sempre virada para a câmera.
import * as THREE from 'three';
import { textura } from '../comum/formas.js';

export function criarPlaca(nome) {
  const desenhar = (texto) => (ctx) => {
    ctx.clearRect(0, 0, 256, 96);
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
    ctx.fillText(texto, 128, 51, 210);
  };
  const imagem = textura(256, 96, desenhar(nome));
  const placa = new THREE.Sprite(new THREE.SpriteMaterial({ map: imagem }));
  placa.scale.set(0.8, 0.3, 1);
  let escrito = nome;
  // Só redesenha quando o texto muda: cada mudança reenvia a imagem à placa de vídeo.
  placa.userData.escrever = (texto) => {
    if (texto === escrito) return;
    escrito = texto;
    desenhar(texto)(imagem.image.getContext('2d'));
    imagem.needsUpdate = true;
  };
  return placa;
}
