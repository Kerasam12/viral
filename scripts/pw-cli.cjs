// Ubica els fitxers temporals de la CLI dins del projecte en sistemes Linux.
const path = require('node:path')
const os = require('node:os')
if (process.platform === 'linux') {
  process.env.PLAYWRIGHT_BROWSERS_PATH ||= path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), '.cache'), 'ms-playwright')
  process.env.XDG_CACHE_HOME = path.join(__dirname, '..', '.cache-viral')
}
process.env.NO_UPDATE_NOTIFIER = '1'
require('../node_modules/@playwright/cli/playwright-cli.js')
