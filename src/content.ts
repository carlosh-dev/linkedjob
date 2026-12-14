import { getEnabled, onEnabledChange } from "./settings";

const ON_CLASS = "linkedjob-on"; // ativa as regras do content.css
const PENDING_CLASS = "linkedjob-pending"; // esconde a página enquanto decidimos redirecionar
const HIDDEN_ATTR = "data-linkedjob-hidden";
const JOBS_URL = "https://www.linkedin.com/jobs/";

// Itens da barra superior que continuam visíveis.
const ALLOWED_PATHS = ["/jobs", "/messaging"];

const html = document.documentElement;
let enabled = true;

function isFeedPath(pathname: string): boolean {
  return pathname === "/" || pathname === "/feed" || pathname.startsWith("/feed/");
}

function isAllowedHref(href: string): boolean {
  try {
    const url = new URL(href, location.origin);
    return ALLOWED_PATHS.some((p) => url.pathname === p || url.pathname.startsWith(p + "/"));
  } catch {
    return false;
  }
}

function maybeRedirect(): boolean {
  if (enabled && isFeedPath(location.pathname)) {
    location.replace(JOBS_URL);
    return true;
  }
  return false;
}

// O menu "Eu" (perfil, configurações, sair) fica visível.
function isMeMenu(li: Element): boolean {
  return !!li.querySelector('[class*="me-menu"], [class*="global-nav__me"]') ||
    li.className.includes("global-nav__me");
}

// Acha a lista de itens da barra superior a partir do link de Vagas,
// sem depender dos nomes de classe, que o LinkedIn muda com frequência.
function findNavList(): Element | null {
  const jobsLinks = document.querySelectorAll<HTMLAnchorElement>(
    'header a[href*="/jobs"], #global-nav a[href*="/jobs"], nav a[href*="/jobs"]',
  );
  for (const link of jobsLinks) {
    const li = link.closest("li");
    const list = li?.parentElement;
    if (list && list.children.length >= 3) return list;
  }
  return null;
}

function hideNavItems(): void {
  const list = findNavList();
  if (!list) return;
  for (const li of Array.from(list.children)) {
    const links = Array.from(li.querySelectorAll<HTMLAnchorElement>("a[href]"));
    const keep = links.some((a) => isAllowedHref(a.href)) || isMeMenu(li);
    if (keep) li.removeAttribute(HIDDEN_ATTR);
    else if (!li.hasAttribute(HIDDEN_ATTR)) li.setAttribute(HIDDEN_ATTR, "");
  }
}

function apply(): void {
  if (!enabled) return;
  if (maybeRedirect()) return;
  hideNavItems();
}

// O LinkedIn é uma SPA: reaplica quando o DOM ou a URL mudam.
let scheduled = false;
function scheduleApply(): void {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => {
    scheduled = false;
    apply();
  });
}

function setEnabledState(value: boolean): void {
  enabled = value;
  html.classList.toggle(ON_CLASS, value);
  if (value) apply();
}

// Começa ligado para não mostrar o feed por um instante; corrige assim que lemos a preferência.
html.classList.add(ON_CLASS);
if (isFeedPath(location.pathname)) html.classList.add(PENDING_CLASS);

getEnabled().then((value) => {
  setEnabledState(value);
  html.classList.remove(PENDING_CLASS);
});
onEnabledChange(setEnabledState);

new MutationObserver(scheduleApply).observe(html, { childList: true, subtree: true });
window.addEventListener("popstate", scheduleApply);
// Navigation API (Chrome 102+): avisa sobre navegações internas da SPA.
(window as unknown as { navigation?: EventTarget }).navigation?.addEventListener(
  "navigatesuccess",
  scheduleApply,
);
