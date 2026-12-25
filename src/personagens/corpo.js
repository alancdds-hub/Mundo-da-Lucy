// Escolhe o corpo pela ficha. Por enquanto só há o boneco; o modelo .vrm entra na P2.9.
import { criarBoneco } from './boneco.js';

export function criarCorpo(ficha) {
  return criarBoneco({ ...ficha.boneco, altura: ficha.altura });
}
