// Adaptador de les versions fixades al lockfile. Sense baixades ni perfil personal.
const { existsSync } = require('node:fs')
const { registry } = require('playwright-core/lib/coreBundle')
const executable = registry.registry.findExecutable('chromium-headless-shell')?.executablePath()
if (!executable || !existsSync(executable)) {
  throw new Error('Falta Chromium. Executa node node_modules/playwright/cli.js install chromium --only-shell')
}
process.env.NO_UPDATE_NOTIFIER = '1'
process.argv.push('--executable-path', executable)
require('../node_modules/@playwright/mcp/cli.js')
