const raiz = document.documentElement;
const inicio = document.querySelector('#inicio');
const projetos = [...document.querySelectorAll('.projeto')];
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
let atual = null;
let rolagem = null;

/* Cada projeto tem um endereço próprio (#helpdesk, #fipe, #neurocalc) */
const partes = (projeto) => {
  const linha = projeto && document.querySelector(`[data-projeto="${projeto.id.replace('projeto-', '')}"]`);
  const dono = projeto?.hidden ? linha : projeto;
  return dono ? [dono.querySelector('.nome'), dono.querySelector('img')] : [];
};
const nomear = (elementos, ligar) => elementos.forEach((el, i) => { el.style.viewTransitionName = ligar ? ['nome', 'imagem'][i] : ''; });

function mostrar(novo) {
  if (novo && !atual) rolagem = scrollY;
  inicio.hidden = Boolean(novo);
  projetos.forEach((p) => { p.hidden = p !== novo; });
  const suave = raiz.style.scrollBehavior;
  raiz.style.scrollBehavior = 'auto';
  if (novo) {
    scrollTo(0, 0);
    novo.querySelector('h2').focus({ preventScroll: true });
  } else {
    const secao = location.hash === '#projetos' || !location.hash ? null : document.querySelector(location.hash);
    if (secao) secao.scrollIntoView();
    else if (rolagem === null) document.querySelector('#projetos').scrollIntoView();
    else scrollTo(0, rolagem);
  }
  raiz.style.scrollBehavior = suave;
  atual = novo;
  dispatchEvent(new Event('scroll'));
}

function navegar(animar) {
  const novo = document.getElementById(`projeto-${location.hash.slice(1)}`);
  if (novo === atual) return;
  if (!animar || calmo.matches || !document.startViewTransition) return mostrar(novo);

  // Entre a lista e um projeto, o nome e a imagem são os mesmos elementos em movimento
  const alvo = atual && novo ? null : novo || atual;
  const antes = partes(alvo);
  nomear(antes, true);
  let depois = [];
  document.startViewTransition(() => {
    nomear(antes, false);
    mostrar(novo);
    depois = partes(alvo);
    nomear(depois, true);
  }).finished.finally(() => nomear(depois, false));
}
addEventListener('hashchange', () => navegar(true));
navegar(false);

/* A luz do topo das molduras acompanha o mouse */
const molduras = document.querySelectorAll('.abertura, .cartao, .painel');
if (matchMedia('(hover: hover)').matches && !calmo.matches) {
  addEventListener('pointermove', (e) => {
    molduras.forEach((m) => {
      const r = m.getBoundingClientRect();
      if (r.width && r.bottom > 0 && r.top < innerHeight) m.style.setProperty('--luz', `${Math.max(10, Math.min(90, ((e.clientX - r.left) / r.width) * 100))}%`);
    });
  }, { passive: true });
}

/* Item aceso no menu */
const links = [...document.querySelectorAll('.topo nav a')];
const acender = () => {
  raiz.classList.toggle('rolou', scrollY > 30);
  let ativo = 0;
  if (!atual) {
    links.forEach((a, i) => { if (document.querySelector(a.hash).getBoundingClientRect().top < innerHeight * 0.5) ativo = i; });
    if (scrollY > 200 && innerHeight + scrollY >= raiz.scrollHeight - 4) ativo = links.length - 1;
  }
  links.forEach((a, i) => (i === ativo ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
};
addEventListener('scroll', acender, { passive: true });
acender();
