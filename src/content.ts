import { getEnabled, onEnabledChange } from "./settings";

const ON_CLASS = "linkedjob-on"; // ativa as regras do content.css
const PENDING_CLASS = "linkedjob-pending"; // esconde a página enquanto decidimos redirecionar
const HIDDEN_ATTR = "data-linkedjob-hidden";
const JOBS_URL = "https://www.linkedin.com/jobs/";

// Itens da barra superior que continuam visíveis.
const ALLOWED_PATHS = ["/jobs", "/messaging", "/notifications"];

// Notificações que contam como oportunidade de emprego (texto do card).
// Escrito sem acento: o texto é comparado sem acento e em minúsculas.
const JOB_TEXT = /\bvagas?\b|\bjobs?\b|oportunidades? de emprego|novas oportunidades|recrutador|recruiter|candidatura|\bhiring\b|contratando/;
// Links que apontam para vagas.
const JOB_LINK = /^\/(comm\/)?jobs(\/|$)/;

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

function normalize(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function isNotificationsPath(pathname: string): boolean {
  return pathname === "/notifications" || pathname.startsWith("/notifications/");
}

function isJobNotification(card: Element): boolean {
  const links = Array.from(card.querySelectorAll<HTMLAnchorElement>("a[href]"));
  if (links.some((a) => {
    try {
      return JOB_LINK.test(new URL(a.href, location.origin).pathname);
    } catch {
      return false;
    }
  })) return true;
  return JOB_TEXT.test(normalize(card.textContent ?? ""));
}

// Acha os cards de notificação. Tenta os marcadores que o LinkedIn usa
// e, se nenhum existir, cai para os itens da maior lista dentro de <main>.
function findNotificationCards(): Element[] {
  const main = document.querySelector("main");
  if (!main) return [];
  const marked = Array.from(main.querySelectorAll(
    'article, [data-finite-scroll-hotkey-item], [data-urn*="notification" i], [data-view-name*="notification" i]',
  ));
  // Fica só com os mais externos, para não esconder pedaços de um card.
  const outer = marked.filter((el) => !marked.some((o) => o !== el && o.contains(el)));
  if (outer.length) return outer;

  let best: Element | null = null;
  for (const list of Array.from(main.querySelectorAll("ul, ol"))) {
    if (!best || list.children.length > best.children.length) best = list;
  }
  return best && best.children.length >= 3 ? Array.from(best.children) : [];
}

// Na página de notificações, deixa só as de oportunidade de emprego.
function filterNotifications(): void {
  if (!isNotificationsPath(location.pathname)) return;
  for (const card of findNotificationCards()) {
    const keep = isJobNotification(card);
    if (keep) card.removeAttribute(HIDDEN_ATTR);
    else if (!card.hasAttribute(HIDDEN_ATTR)) card.setAttribute(HIDDEN_ATTR, "");
  }
}

// O contador vermelho de Notificações soma todas as notificações, inclusive
// as que escondemos, então ele também some.
function hideNotificationBadge(li: Element): void {
  for (const badge of Array.from(li.querySelectorAll('[class*="badge"]'))) {
    if (!badge.hasAttribute(HIDDEN_ATTR)) badge.setAttribute(HIDDEN_ATTR, "");
  }
}

function hideNavItems(): void {
  const list = findNavList();
  if (!list) return;
  for (const li of Array.from(list.children)) {
    const links = Array.from(li.querySelectorAll<HTMLAnchorElement>("a[href]"));
    const keep = links.some((a) => isAllowedHref(a.href)) || isMeMenu(li);
    if (keep) li.removeAttribute(HIDDEN_ATTR);
    else if (!li.hasAttribute(HIDDEN_ATTR)) li.setAttribute(HIDDEN_ATTR, "");
    if (links.some((a) => isAllowedHref(a.href) && a.href.includes("/notifications"))) {
      hideNotificationBadge(li);
    }
  }
}

function apply(): void {
  if (!enabled) return;
  if (maybeRedirect()) return;
  hideNavItems();
  filterNotifications();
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
