// Sorteia uma chave no próprio aparelho. Nada sai daqui.
const $ = (id) => document.getElementById(id);
const JARDIM = 'https://alancdds-hub.github.io/Mundo-da-Lucy/';
const LETRAS = 'abcdefghijkmnpqrstuvwxyz23456789'; // 32, sem as que se confundem (l, o, 0, 1)

const sortear = (tamanho) => Array.from(crypto.getRandomValues(new Uint8Array(tamanho)), (n) => LETRAS[n % 32]).join('');

$('papel').addEventListener('change', () => { $('nome').value = { DONO: 'alan', MUSE: 'lucy', AMIGO: '' }[$('papel').value]; });

$('nova').addEventListener('submit', (e) => {
  e.preventDefault();
  const id = $('nome').value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (!id) return;
  const chave = `${id}.${sortear(32)}`;
  const muse = $('papel').value === 'MUSE';
  $('segredo').textContent = `${$('papel').value}_${id.toUpperCase().replaceAll('-', '_')}`;
  $('valor').textContent = chave;
  $('link').textContent = `${muse ? `${location.origin}/` : JARDIM}#chave=${chave}`;
  $('explica').textContent = muse
    ? 'A cabine dela. Abra no navegador da Muse, ou mande só para ela, no aplicativo.'
    : 'O jardim, já com a chave. Abra uma vez em cada aparelho; depois ele lembra sozinho.';
  $('pronta').hidden = false;
});

document.addEventListener('click', async ({ target }) => {
  if (!target.matches('.copiar')) return;
  const antes = target.textContent;
  try {
    await navigator.clipboard.writeText($(target.dataset.de).textContent);
    target.textContent = '✓ copiado';
  } catch { target.textContent = 'selecione e copie'; }
  setTimeout(() => { target.textContent = antes; }, 2000);
});
