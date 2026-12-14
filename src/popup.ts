import { getEnabled, setEnabled } from "./settings";

const toggle = document.querySelector<HTMLInputElement>("#toggle")!;
const status = document.querySelector<HTMLElement>("#status")!;

function render(value: boolean): void {
  toggle.checked = value;
  status.textContent = value
    ? "Mostrando só Vagas e Mensagens."
    : "LinkedIn completo (extensão pausada).";
}

getEnabled().then(render);

toggle.addEventListener("change", async () => {
  await setEnabled(toggle.checked);
  render(toggle.checked);
});
