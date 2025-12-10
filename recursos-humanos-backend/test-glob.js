const glob = require('glob')
const path = require('path')

const basePath = __dirname
console.log('Base path:', basePath)

const seedsPath = path.join(basePath, 'database', 'seeds', '*.ts')
console.log('Seeds pattern:', seedsPath)

const files = glob.sync(seedsPath)
console.log(`Found ${files.length} seed files:`)
files.forEach(f => console.log(' -', f))
