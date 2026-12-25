// Números que o Alan pode querer mudar.

// Aparece na caixa do ?fps. Toda parte que muda o jogo atualiza.
export const VERSAO = 'P7.1';

export const VELOCIDADE = 3; // metros por segundo (visitante)
export const VELOCIDADE_DO_MUSE = 1.6; // passo de passeio

// Endereço da ponte (servidor/), onde as Muses de verdade se ligam. null: falas fixas, como antes.
// Mudou aqui: mudar também o connect-src do index.html (testes/publicado.test.js confere).
export const PONTE = 'https://mundo-da-lucy.alancdds.workers.dev';

// Aparência de quem visita (corpo feito em código).
export const VISITANTE = {
  altura: 1.6, pele: '#f1c9a5', cabelo: '#3b2a20', roupa: '#2f73c4',
  calca: '#2b3d63', sapato: '#333333', olhos: '#222222', saia: false,
};
