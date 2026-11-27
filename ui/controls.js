// Add an illustrated action cue to generated dialogue and menu controls.
import { t } from "../i18n.js";
const cues = () =>
  new Map([
    [t("text.close"), "close"],
    [t("text.back"), "close"],
    [t("text.later"), "close"],
    [t("text.resume"), "resume"],
    [t("text.continue"), "resume"],
    [t("menu.newGame"), "sword"],
    [t("text.settings"), "settings"],
    [t("shop.buyPotion"), "potion"],
    [t("text.drink"), "potion"],
    [t("tavern.eatFood"), "interact"],
    [t("text.accept"), "quest"],
    [t("text.i.ll.help"), "quest"],
    [t("text.skip"), "resume"],
    [t("text.tell.me.more"), "interact"],
    [t("text.main.menu"), "quest"],
    [t("text.return.to.village"), "quest"],
  ]);
const decorateButtons = (root) => {
  const icons = cues();
  for (const button of root.querySelectorAll("button")) {
    if (button.closest(".slots")) continue;
    const icon = icons.get(button.textContent.trim());
    if (icon) {
      button.classList.add("icon-action");
      button.style.setProperty("--icon", "url(./ui/" + icon + ".png)");
    }
  }
};
for (const id of ["modal", "answers"]) {
  const root = document.getElementById(id);
  new MutationObserver(() => decorateButtons(root)).observe(root, {
    childList: true,
    subtree: true,
  });
}
