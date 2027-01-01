// 在可信的本地检出中执行 node --test test/atlas-650e.test.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

// 复用离线页里的 Three.js 和场景工厂。略过画布贴图和浏览器启动代码。
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
const start = html.indexOf('<script>(()=>{')
const end = html.indexOf('var Bg=e=>', start)
assert(start >= 0 && end > start, '请核对离线页内联脚本及机柜模型的位置')
const { rack, links, drawer, tags, layer, Vector3, Raycaster, labels } = runInNewContext(
  html.slice(start + '<script>'.length, end) + `
    Wt = (width, height) => ({ image: { width, height }, userData: {} })
    const profile = fx('#650e-16'), links = Jc(profile)
    return { rack: g5(profile, links), links, drawer: tv, tags: rackTags650,
      layer: card => qu(profile.model, card), Vector3: D, Raycaster: Mo, labels: drawerTags650 }
  })()`, {
    document: { querySelector: () => null }, AbortController, URLSearchParams,
    innerWidth: 1580, innerHeight: 950, window: { innerWidth: 1580 },
  }, { timeout: 10000, filename: 'index.html' })

const pairs = links.filter(link => link.type === 'uplink')
const pick = point => rack.pick(new Raycaster(point.clone().add(new Vector3(0, 0, 1)), new Vector3(0, 0, -1)).ray, .001)

test('650E 双机的 64 组逻辑对端均落在各自的抽屉，数字条两端可点选', () => {
  assert.equal(links.filter(link => link.type === 'access').length, 56)
  assert.equal(pairs.length, 64)
  assert.equal(rack.paths.size, 64)
  const endpoints = new Set()
  const levels = [0, 0, 0, 0]
  for (const link of pairs) {
    levels[2 * Math.floor(link.plane / 4) + Math.floor(link.port / 4)]++
    const { samples } = rack.paths.get(link.id)
    for (const [node, card, point] of [[0, link.plane, samples[0]], [1, link.port, samples.at(-1)]]) {
      assert.equal(point.y > rack.nodeY(node), layer(card) === 'npu', link.id)
      assert.equal(pick(point)?.link, link, link.id)
      endpoints.add(point.toArray().join(','))
    }
  }
  assert.equal(endpoints.size, 128)
  assert.deepEqual(levels, [16, 16, 16, 16])
})

test('650E 的节点入口和直连标签跟随 A/B 两组线束', () => {
  for (const [a, b] of [[false, false], [true, false], [false, true], [true, true]]) {
    rack.cableMaterials[0].visible = a
    rack.cableMaterials[1].visible = b
    const labels = tags(rack)
    assert.deepEqual(Array.from(labels, t => t[0]),
      ['计算节点 N01', '计算节点 N02', '计算机柜', ...(a || b ? ['双机直连'] : [])])
    if (a || b) {
      const [, , { link }, , , anchor] = labels.at(-1)
      assert(rack.cableMaterials[link.plane % 2].visible)
      assert(anchor.distanceTo(rack.route(link).curve.getPoint(.5)) < 1e-5)
    }
  }
})

test('650E 单机隐藏数字条，链路聚焦时仍可从两端选择对端', () => {
  for (const material of rack.cableMaterials) material.visible = false
  try {
    const link = pairs[7]
    const { samples } = rack.paths.get(link.id)
    assert.notEqual(pick(samples[0])?.kind, 'link')
    rack.setPeerFocus650(link)
    for (const pair of pairs) {
      const points = rack.paths.get(pair.id).samples
      assert.equal(pick(points[0])?.link, pair)
      assert.equal(pick(points.at(-1))?.link, pair)
    }
  } finally {
    rack.setPeerFocus650(null)
    for (const material of rack.cableMaterials) material.visible = true
  }
})

test('650E 上层 05–08、下层 01–04 在散热器装卸前后均能点回同一颗 NPU', () => {
  const server = drawer('650e')
  for (const [id, first] of [['npu', 4], ['npuLower', 0]]) {
    for (const open of [false, true]) {
      server.expose(open ? id : null)
      server.root.updateMatrixWorld(true)
      const row = Array.from({ length: 4 }, (_, i) => server.chipPoint(id, first + i))
      for (const [i, point] of row.entries()) {
        assert.equal(layer(first + i), id)
        assert.equal(point.z, row[0].z)
        if (i) assert(point.x > row[i - 1].x)
        const hit = server.inspect(new Raycaster(point.clone().add(new Vector3(0, 2, 0)), new Vector3(0, -1, 0)), id)
        assert.equal(hit?.kind, 'chip')
        assert.equal(hit.port, first + i)
      }
    }
  }
})

test('650E 的 CPU 抽屉正面只标出前部组件，混合存储注明 RAID 条件', () => {
  const cpu = drawer('650e').parts.find(part => part.id === 'cpu')
  const front = Array.from(labels(cpu, false)).filter(tag => tag[2].face === 'front')
  assert.deepEqual(front.map(tag => tag[0]), ['硬盘背板', 'OCP 卡位', 'Riser 支架 × 3'])
  const storage = model => drawer(model).parts.find(part => part.id === 'storage').detail
  assert.match(storage('650e'), /8 NVMe \+ 2 SATA 方案时需配 RAID 卡/)
  for (const model of ['850', '850e']) assert.doesNotMatch(storage(model), /8 NVMe \+ 2 SATA 方案时需配 RAID 卡/)
})
