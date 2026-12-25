const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');
const { promisify } = require('util');

const run = promisify(execFile);

const FONT_FILE = 'DepartureMono-Regular.otf';
const FONT_PATTERN = /departure[ _-]?mono/i;
const USER_KEY = 'HKCU:\\Software\\Microsoft\\Windows NT\\CurrentVersion\\Fonts';
const SYSTEM_KEY = 'HKLM:\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Fonts';

// Las rutas llegan por variables de entorno para no tener que escaparlas.
const WINDOWS_CHECK = `
foreach ($key in $env:LUISGFR_FONT_KEYS -split ';') {
  if (Test-Path $key) { (Get-Item $key).Property }
}`;

// Registra la fuente para el usuario y la carga ya, sin cerrar la sesión de Windows.
const WINDOWS_REGISTER = `
$ErrorActionPreference = 'Stop'
$key = $env:LUISGFR_FONT_KEY
$file = $env:LUISGFR_FONT_PATH
if (-not (Test-Path $key)) { New-Item -Path $key -Force | Out-Null }
New-ItemProperty -Path $key -Name 'Departure Mono (TrueType)' -Value $file -PropertyType String -Force | Out-Null
Add-Type -Namespace LuisGFR -Name Native -MemberDefinition @'
[DllImport("gdi32.dll", CharSet = CharSet.Unicode)]
public static extern int AddFontResourceW(string path);
[DllImport("user32.dll", CharSet = CharSet.Unicode)]
public static extern IntPtr SendMessageTimeoutW(IntPtr hWnd, uint msg, IntPtr w, IntPtr l, uint flags, uint timeout, out IntPtr result);
'@
if ([LuisGFR.Native]::AddFontResourceW($file) -eq 0) { throw 'Windows no pudo cargar la fuente.' }
$result = [IntPtr]::Zero
[void][LuisGFR.Native]::SendMessageTimeoutW([IntPtr]0xffff, 0x1D, [IntPtr]::Zero, [IntPtr]::Zero, 2, 1000, [ref]$result)
`;

function powershell(script, env) {
  const exe = path.join(
    process.env.SystemRoot || 'C:\\Windows',
    'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe'
  );
  const encoded = Buffer.from(script, 'utf16le').toString('base64');
  return run(exe, ['-NoProfile', '-NonInteractive', '-EncodedCommand', encoded], {
    env: { ...process.env, ...env },
    windowsHide: true,
    timeout: 30000
  });
}

function userFontDir() {
  switch (process.platform) {
    case 'win32':
      return path.join(
        process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'),
        'Microsoft', 'Windows', 'Fonts'
      );
    case 'darwin':
      return path.join(os.homedir(), 'Library', 'Fonts');
    default:
      return path.join(
        process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local', 'share'),
        'fonts'
      );
  }
}

async function dirHasFont(dir) {
  try {
    return (await fs.promises.readdir(dir)).some((name) => FONT_PATTERN.test(name));
  } catch {
    return false;
  }
}

async function isFontInstalled({ keys = [USER_KEY, SYSTEM_KEY] } = {}) {
  if (process.platform === 'win32') {
    const { stdout } = await powershell(WINDOWS_CHECK, { LUISGFR_FONT_KEYS: keys.join(';') });
    return FONT_PATTERN.test(stdout);
  }
  if (await dirHasFont(userFontDir())) return true;
  if (process.platform === 'darwin') return dirHasFont('/Library/Fonts');
  try {
    return FONT_PATTERN.test((await run('fc-list', [':', 'family'])).stdout);
  } catch {
    return false;
  }
}

async function installFont(extensionPath, { dir = userFontDir(), key = USER_KEY } = {}) {
  const target = path.join(dir, FONT_FILE);
  await fs.promises.mkdir(dir, { recursive: true });
  await fs.promises.copyFile(path.join(extensionPath, 'fonts', FONT_FILE), target);

  if (process.platform === 'win32') {
    await powershell(WINDOWS_REGISTER, { LUISGFR_FONT_KEY: key, LUISGFR_FONT_PATH: target });
  } else if (process.platform !== 'darwin') {
    // Sin fontconfig la copia sigue siendo válida.
    await run('fc-cache', ['-f', dir]).catch(() => {});
  }
  return target;
}

module.exports = { isFontInstalled, installFont };
