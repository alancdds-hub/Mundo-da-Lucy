// Escolhe o corpo pela ficha e veste os acessórios. Por enquanto só há o boneco; o .vrm entra na P2.9.
import { criarBoneco } from './boneco.js';
import { criarAcessorio } from './acessorios.js';

export function criarCorpo(ficha) {
  const corpo = criarBoneco({ ...ficha.boneco, altura: ficha.altura });
  vestir(corpo, ficha);
  return corpo;
}

// "so": "boneco" marca o que o modelo pronto já traz (o cabelo, por exemplo).
export function vestir(corpo, ficha, tipoDeCorpo = 'boneco') {
  for (const { tipo, apoio, cor, so, posicao = [0, 0, 0], giro = [0, 0, 0], escala = 1 } of ficha.acessorios) {
    if (so && so !== tipoDeCorpo) continue;
    const onde = corpo.apoios[apoio];
    if (!onde) {
      console.warn(`acessório ${tipo}: apoio desconhecido ${apoio}`);
      continue;
    }
    const peca = criarAcessorio(tipo, cor);
    if (!peca) continue;
    peca.position.set(...posicao);
    peca.rotation.set(...giro);
    peca.scale.setScalar(escala);
    onde.add(peca);
  }
}
