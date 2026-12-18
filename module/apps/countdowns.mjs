import { CANDELA, SYSTEM_ID } from "../config.mjs";
import { countdownStep } from "../dice/logic.mjs";
import { formData, esc } from "../helpers/chat.mjs";

const { ApplicationV2, HandlebarsApplicationMixin, DialogV2 } = foundry.applications.api;
const loc = key => game.i18n.localize(key);
const fmt = (key, data) => game.i18n.localize(key, data);

/**
 * Dados de cuenta atrás (p. 166-167). Se guardan en un ajuste de mundo: solo el GM los modifica;
 * los jugadores ven los que el GM marque como visibles.
 */
export class CountdownTracker extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "candela-countdowns",
    classes: ["candela-obscura", "candela-dialog", "countdowns"],
    window: { title: "CANDELA.Countdown.Title", icon: "fa-solid fa-hourglass-half", resizable: true },
    position: { width: 460, height: "auto" },
    actions: {
      add: CountdownTracker.onAdd,
      remove: CountdownTracker.onRemove,
      step: CountdownTracker.onStep,
      outcome: CountdownTracker.onOutcome,
      toggleVisible: CountdownTracker.onToggleVisible,
      nextPhase: CountdownTracker.onNextPhase
    }
  };

  static PARTS = {
    body: { template: `systems/${SYSTEM_ID}/templates/apps/countdowns.hbs` }
  };

  static get list() {
    return foundry.utils.deepClone(game.settings.get(SYSTEM_ID, "countdowns") ?? []);
  }

  static async save(list) {
    return game.settings.set(SYSTEM_ID, "countdowns", list);
  }

  /** @override */
  async _prepareContext() {
    const isGM = game.user.isGM;
    const list = CountdownTracker.list.filter(c => isGM || c.visible).map(c => ({
      ...c,
      typeLabel: loc(`CANDELA.Countdown.Type.${c.type}`),
      done: c.value <= 0,
      hasNext: c.phase < c.phases.length - 1,
      phaseLabel: c.phases.length > 1 ? fmt("CANDELA.Countdown.Phase", { n: c.phase + 1, total: c.phases.length }) : "",
      steps: Object.entries(CANDELA.countdown[c.type] ?? {}).map(([outcome, n]) => ({
        outcome, n, label: loc(CANDELA.outcomes[outcome])
      }))
    }));
    return { isGM, list };
  }

  static async onAdd() {
    const types = Object.keys(CANDELA.countdown).map(t => `<option value="${t}">${esc(loc(`CANDELA.Countdown.Type.${t}`))}</option>`).join("");
    const content = `
      <div class="form-group"><label>${loc("CANDELA.Countdown.Name")}</label><div class="form-fields"><input type="text" name="name" autofocus></div></div>
      <div class="form-group"><label>${loc("CANDELA.Countdown.TypeLabel")}</label><div class="form-fields"><select name="type">${types}</select></div>
        <p class="hint">${loc("CANDELA.Countdown.TypeHint")}</p></div>
      <div class="form-group"><label>${loc("CANDELA.Countdown.Values")}</label><div class="form-fields"><input type="text" name="values" value="4"></div>
        <p class="hint">${loc("CANDELA.Countdown.ValuesHint")}</p></div>
      <div class="form-group"><label>${loc("CANDELA.Countdown.Visible")}</label><div class="form-fields"><input type="checkbox" name="visible" checked></div></div>`;
    const data = await DialogV2.wait({
      classes: ["candela-obscura", "candela-dialog"],
      window: { title: loc("CANDELA.Countdown.Add"), icon: "fa-solid fa-hourglass-start" },
      content, rejectClose: false,
      buttons: [
        { action: "ok", label: loc("CANDELA.Confirm"), default: true, callback: (event, button) => formData(button.form) },
        { action: "cancel", label: loc("CANDELA.Cancel"), callback: () => null }
      ]
    });
    if (!data || data === "cancel") return;
    const phases = String(data.values ?? "").split(/[,;\s]+/).map(v => Math.trunc(Number(v))).filter(v => v > 0);
    if (!phases.length) phases.push(4);
    const list = CountdownTracker.list;
    list.push({
      id: foundry.utils.randomID(),
      name: String(data.name ?? "").trim() || loc("CANDELA.Countdown.Unnamed"),
      type: CANDELA.countdown[data.type] ? data.type : "completion",
      phases, phase: 0, value: phases[0], visible: !!data.visible
    });
    return CountdownTracker.save(list);
  }

  static #find(target) {
    const id = target.closest("[data-countdown-id]")?.dataset.countdownId;
    const list = CountdownTracker.list;
    return { list, entry: list.find(c => c.id === id) };
  }

  static async #change(list, entry, value) {
    const before = entry.value;
    entry.value = Math.max(0, value);
    await CountdownTracker.save(list);
    if (before > 0 && entry.value === 0) {
      const data = {
        content: `<div class="candela-card countdown"><header class="card-header"><h3>${esc(entry.name)}</h3></header>`
          + `<div class="card-body"><p>${loc("CANDELA.Countdown.Reached")}</p></div></div>`
      };
      if (!entry.visible) data.whisper = ChatMessage.implementation.getWhisperRecipients("GM").map(u => u.id);
      await ChatMessage.implementation.create(data);
    }
  }

  static async onRemove(event, target) {
    const { list, entry } = CountdownTracker.#find(target);
    if (!entry) return;
    return CountdownTracker.save(list.filter(c => c.id !== entry.id));
  }

  static async onStep(event, target) {
    const { list, entry } = CountdownTracker.#find(target);
    if (!entry) return;
    return CountdownTracker.#change(list, entry, entry.value + (Number(target.dataset.delta) || 0));
  }

  /** Reduce la cuenta según el resultado de una tirada (p. 166). */
  static async onOutcome(event, target) {
    const { list, entry } = CountdownTracker.#find(target);
    if (!entry) return;
    return CountdownTracker.#change(list, entry, entry.value - countdownStep(entry.type, target.dataset.outcome));
  }

  static async onToggleVisible(event, target) {
    const { list, entry } = CountdownTracker.#find(target);
    if (!entry) return;
    entry.visible = !entry.visible;
    return CountdownTracker.save(list);
  }

  /** Pasa al siguiente dado de una cuenta atrás por fases (p. 167). */
  static async onNextPhase(event, target) {
    const { list, entry } = CountdownTracker.#find(target);
    if (!entry || entry.phase >= entry.phases.length - 1) return;
    entry.phase += 1;
    entry.value = entry.phases[entry.phase];
    return CountdownTracker.save(list);
  }
}

let tracker = null;

/** Abre (o trae al frente) el panel de cuentas atrás. */
export function openCountdowns() {
  tracker ??= new CountdownTracker();
  tracker.render({ force: true });
  return tracker;
}

/** Repinta el panel cuando cambia el ajuste. */
export function refreshCountdowns() {
  if (tracker?.rendered) tracker.render();
}
