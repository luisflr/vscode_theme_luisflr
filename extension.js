const vscode = require('vscode');
const { isFontInstalled, installFont } = require('./fontInstaller');

const COLOR_THEME = 'LuisGFR Dark';
const ICON_THEME = 'symbols';
const APPLIED_KEY = 'luisgfr.iconThemeApplied';
const FONT_NAME = 'Departure Mono';
const FONT_DECLINED_KEY = 'luisgfr.fontDeclined';
const INSTALL_FONT_COMMAND = 'luisgfr.installFont';

let fontOffered = false;

function isOurThemeActive() {
  return vscode.workspace.getConfiguration('workbench').get('colorTheme') === COLOR_THEME;
}

async function applyIconTheme(context) {
  if (context.globalState.get(APPLIED_KEY) || !isOurThemeActive()) return;

  await context.globalState.update(APPLIED_KEY, true);

  const workbench = vscode.workspace.getConfiguration('workbench');
  if (workbench.get('iconTheme') === ICON_THEME) return;

  const previous = workbench.inspect('iconTheme')?.globalValue;
  await workbench.update('iconTheme', ICON_THEME, vscode.ConfigurationTarget.Global);

  const undo = 'Deshacer';
  const choice = await vscode.window.showInformationMessage(
    'LuisGFR Dark activó el tema de iconos Symbols.',
    undo
  );
  if (choice === undo) {
    await workbench.update('iconTheme', previous, vscode.ConfigurationTarget.Global);
  }
}

async function installFontWithFeedback(context) {
  try {
    await vscode.window.withProgress(
      { location: vscode.ProgressLocation.Notification, title: `Instalando ${FONT_NAME}…` },
      () => installFont(context.extensionPath)
    );
    vscode.window.showInformationMessage(
      `${FONT_NAME} instalada. Cierra todas las ventanas de VS Code y vuelve a abrirlo para verla.`
    );
  } catch (error) {
    vscode.window.showErrorMessage(`No se pudo instalar ${FONT_NAME}: ${error.message}`);
  }
}

async function offerFont(context) {
  if (fontOffered || context.globalState.get(FONT_DECLINED_KEY) || !isOurThemeActive()) return;

  // Si el usuario eligió otra fuente, no se le ofrece esta.
  const family = vscode.workspace.getConfiguration('editor').get('fontFamily') || '';
  if (!family.includes(FONT_NAME)) return;

  fontOffered = true;
  try {
    if (await isFontInstalled()) return;
  } catch {
    return;
  }

  const install = 'Instalar';
  const decline = 'Ahora no';
  const choice = await vscode.window.showInformationMessage(
    `LuisGFR Dark usa la fuente ${FONT_NAME}, que no está instalada. ¿Quieres instalarla para tu usuario?`,
    install,
    decline
  );
  if (choice === install) await installFontWithFeedback(context);
  if (choice === decline) await context.globalState.update(FONT_DECLINED_KEY, true);
}

function onThemeActive(context) {
  applyIconTheme(context);
  offerFont(context);
}

function activate(context) {
  onThemeActive(context);
  context.subscriptions.push(
    vscode.commands.registerCommand(INSTALL_FONT_COMMAND, () => installFontWithFeedback(context)),
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration('workbench.colorTheme')) onThemeActive(context);
    })
  );
}

function deactivate() {}

module.exports = { activate, deactivate };
