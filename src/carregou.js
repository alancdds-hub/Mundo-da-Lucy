// Roda antes do main.js, para avisar se ele (ou uma peça dele) não chegar pela internet.
window.addEventListener('error', (e) => {
  if (e.target?.id !== 'principal') return;
  document.getElementById('aviso').textContent = 'Não foi possível carregar o jardim. Confira a internet e recarregue a página.';
}, true);
