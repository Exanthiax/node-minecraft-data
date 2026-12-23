/* eslint-env mocha */
const assert = require('assert')
const path = require('path')

describe('load', () => {
  it('loads the lib', () => {
    require('minecraft-data')
    require('../example')
  })
  it('run the example', () => {
    require('../example')
  })
  it('newerOrEqualTo', () => {
    const mcData = require('minecraft-data')('1.13.2')
    assert.strictEqual(mcData.isNewerOrEqualTo('1.13'), true)
    assert.strictEqual(mcData.isOlderThan('1.14'), true)
    assert.strictEqual(mcData.isOlderThan('1.13'), false)
    assert.strictEqual(mcData.isNewerOrEqualTo('1.14'), false)
    assert.strictEqual(mcData.isNewerOrEqualTo('1.1'), true)

    const firstDataVersion = require('minecraft-data')('15w32a') // dataVersion = 100
    assert.strictEqual(firstDataVersion.isNewerOrEqualTo('15w31c'), true) // no dataVersion

    const mcData188 = require('minecraft-data')('1.8.8')
    assert.strictEqual(mcData188.isNewerOrEqualTo('1.8'), true, '1.8.8>1.8')

    const mcDataBedrock1Dot7Dot10 = require('minecraft-data')('bedrock_1.17.10')
    assert.strictEqual(mcDataBedrock1Dot7Dot10.isNewerOrEqualTo('1.17'), true, '1.17.10>1.17')

    const bedrock16220 = require('minecraft-data')('bedrock_1.16.220')
    assert.strictEqual(bedrock16220.isNewerOrEqualTo('1.16.210'), true, 'bedrock_1.16.220>bedrock_1.16.210')
  })
  it('loads pc 26.2', () => {
    const data = require('minecraft-data')('26.2')
    assert.strictEqual(data.version.version, 776)
    assert.strictEqual(data.version.majorVersion, '26.2')
  })
  it('loads pc 26.3', () => {
    const data = require('minecraft-data')('26.3')
    assert.strictEqual(data.version.version, 777)
    assert.strictEqual(data.version.majorVersion, '26.3')
  })
  it('loads pc 26.4', () => {
    const data = require('minecraft-data')('26.4')
    assert.strictEqual(data.version.version, 778)
    assert.strictEqual(data.version.minecraftVersion, '26.4')
  })
  it('loads pc 26.4.1', () => {
    const data = require('minecraft-data')('26.4.1')
    assert.strictEqual(data.version.version, 779)
    assert.strictEqual(data.version.minecraftVersion, '26.4.1')
    assert.strictEqual(data.version.majorVersion, '26.4')
    assert(data.isNewerOrEqualTo('26.4'))
  })
  it('picks 26.4 and 26.4.1 by protocol number', () => {
    assert.strictEqual(require('minecraft-data')(778).version.minecraftVersion, '26.4')
    assert.strictEqual(require('minecraft-data')(779).version.minecraftVersion, '26.4.1')
  })
  it('exposes the static registries', () => {
    assert.strictEqual(require('minecraft-data')('26.4.1').registries['minecraft:menu'].entries['minecraft:jukebox'].protocol_id, 8)
  })
  it('loads pc 26.1.2 from the 26.1 data', () => {
    assert.strictEqual(require('minecraft-data')('26.1.2').version.majorVersion, '26.1')
  })
})

describe('data commit', () => {
  it('matches the submodule', () => {
    const { execFileSync } = require('child_process')
    const submodule = execFileSync('git', ['ls-files', '--stage', 'minecraft-data'], { cwd: path.join(__dirname, '..'), encoding: 'utf8' }).split(' ')[1]
    assert.strictEqual(require('../package.json').dataCommit, submodule)
  })
})

describe('versions with block data have block state IDs', () => {
  const mcData = require('minecraft-data')
  const versions = require('minecraft-data').versions
  let oks = 0
  for (const type in versions) {
    for (const version of versions[type]) {
      it(type + ' ' + version.minecraftVersion, () => {
        const data = mcData(type + '_' + version.minecraftVersion)
        if (data?.blocks) {
          for (const block of data.blocksArray) {
            assert.ok(block.defaultState > -1)
            oks++
          }
        }
      })
    }
  }
  after(() => {
    console.log(oks, 'OKs')
    assert(oks > 0)
  })
})

describe('supportFeature', () => {
  it('dimensionIsAnInt is only accessible in 1.8 - 1.15.2', () => {
    const mcData1Dot9 = require('minecraft-data')('1.9')
    const mcData1Dot17 = require('minecraft-data')('1.17')
    assert.equal(mcData1Dot9.supportFeature('dimensionIsAnInt'), true)
    assert.equal(mcData1Dot17.supportFeature('dimensionIsAnInt'), false)
  })

  it('metadataIxOfItem works right', () => {
    const assertions = {
      1.18: 8,
      1.17: 8,
      '1.16.1': 7,
      1.16: 7,
      1.15: 7,
      '1.13.2': 6,
      '1.10': 6,
      '1.9.1': 5,
      1.9: 5,
      1.8: 8
    }
    for (const [k, v] of Object.entries(assertions)) {
      const mcData = require('minecraft-data')(k)
      const newVal = mcData.supportFeature('metadataIxOfItem')
      assert.equal(newVal, v, `Failed on mc version ${k} | Expected: ${v}, Got: ${newVal}`)
    }
  })

  it('handles "_major" correctly on itemSerializationUsesBlockId', function () {
    const mcData1Dot9 = require('minecraft-data')('1.9')
    const mcData1Dot17 = require('minecraft-data')('1.12.2')
    assert.equal(mcData1Dot9.supportFeature('itemSerializationUsesBlockId'), true)
    assert.equal(mcData1Dot17.supportFeature('itemSerializationUsesBlockId'), true)
  })

  it('works on bedrock 1.18.0', function () {
    const mcData = require('minecraft-data')('bedrock_1.18.0')
    assert.equal(mcData.supportFeature('newRecipeSchema'), true)
    assert.equal(mcData.supportFeature('fakeRecipeSchema'), false)
  })

  it('works on bedrock 1.19.1', function () {
    const mcData = require('minecraft-data')('bedrock_1.19.1')
    assert.equal(mcData.supportFeature('newRecipeSchema'), true)
    assert.equal(mcData.supportFeature('fakeRecipeSchema'), false)
    assert(mcData.blockMappings.length > 0)
  })

  it('compares pc 1.7.10 correctly', function () {
    const mcData = require('minecraft-data')('1.7.10')
    assert.strictEqual(mcData.isNewerOrEqualTo('1.7.9'), true)
    assert.strictEqual(mcData.isOlderThan('1.8'), true)
    assert.strictEqual(mcData.isOlderThan('1.7.10'), false)
    assert.strictEqual(mcData.isNewerOrEqualTo('1.7.10'), true)
  })
})
