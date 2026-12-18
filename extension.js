const vscode = require('vscode');

const COLOR_THEME = 'LuisGFR Dark';
const ICON_THEME = 'symbols';
const APPLIED_KEY = 'luisgfr.iconThemeApplied';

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

function activate(context) {
  applyIconTheme(context);
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration('workbench.colorTheme')) applyIconTheme(context);
    })
  );
}

function deactivate() {}

module.exports = { activate, deactivate };
