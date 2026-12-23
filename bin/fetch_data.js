#!/usr/bin/env node

const { execFileSync } = require('child_process')
const fs = require('fs')
const path = require('path')

const root = path.join(__dirname, '..')

if (!fs.existsSync(path.join(root, 'minecraft-data/data/dataPaths.json'))) {
  execFileSync('git', ['submodule', 'update', '--init', '--depth', '1'], { cwd: root, stdio: 'inherit' })
}
