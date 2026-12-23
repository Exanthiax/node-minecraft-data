#!/usr/bin/env node

const { execFileSync } = require('child_process')
const fs = require('fs')
const path = require('path')
const { dataCommit } = require('../package.json')

const root = path.join(__dirname, '..')
const target = path.join(root, 'minecraft-data')

async function fetchData () {
  // npm installs git dependencies without their submodules
  if (fs.existsSync(path.join(target, 'data/dataPaths.json'))) return
  const url = `https://codeload.github.com/Exanthiax/minecraft-data/tar.gz/${dataCommit}`
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Failed to download ${url}: ${response.status}`)
  fs.writeFileSync(path.join(root, 'data.tar.gz'), Buffer.from(await response.arrayBuffer()))
  fs.mkdirSync(target, { recursive: true })
  execFileSync('tar', ['-xzf', 'data.tar.gz', '--strip-components=1', '-C', 'minecraft-data'], { cwd: root, stdio: 'inherit' })
  fs.rmSync(path.join(root, 'data.tar.gz'))
}

fetchData().catch(err => {
  console.error(err)
  process.exit(1)
})
