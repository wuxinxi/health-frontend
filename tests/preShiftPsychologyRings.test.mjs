import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { compileScript, parse } from "@vue/compiler-sfc";
import { computed } from "vue";

// 执行共用组件的真实数据映射，确认新增岗检模式不会改变原详情的默认图标和颜色。
function spectrum(spectrum, compact = false) {
  const source = readFileSync(
    new URL(
      "../src/views/health/details/stressFatigue/components/ResidentSpectrum.vue",
      import.meta.url,
    ),
    "utf8",
  );
  const script = compileScript(parse(source).descriptor, {
    id: "spectrum-test",
  }).content;
  const component = new Function(
    "computed",
    "HealthGlyph",
    script
      .replace(/^import[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, "")
      .replace("export default", "return"),
  )(computed, {});
  return component.setup({ spectrum, compact }, { expose() {} }).items.value;
}

const labels = [
  "攻击性表现",
  "压力表现",
  "紧张表现",
  "警戒 / 可疑表现",
  "平衡表现",
  "自信表现",
  "能量表现",
  "自我调节表现",
  "低落表现",
  "敏感 / 神经质表现",
  "抑制表现",
  "愉悦 / 幸福表现",
];
const rows = labels.map((label, index) => ({
  label,
  value: index === 0 ? 0 : index === 11 ? 100 : index * 8,
  known: true,
  attention: index === 8,
}));

test("岗检与原心理详情复用全部十二维图标解析，保持标签、分值和顺序", () => {
  const original = spectrum(rows);
  const compact = spectrum(rows, true);
  assert.equal(compact.length, 12);
  assert.deepEqual(
    compact.map((item) => item.icon),
    original.map((item) => item.icon),
  );
  assert.deepEqual(
    compact.map((item) => item.label),
    labels,
  );
  assert.deepEqual(
    compact.map((item) => item.value),
    rows.map((item) => item.value),
  );
  assert.equal(original[3].color, "#e39a2d", "原详情默认四色节奏保持不变");
  assert.equal(compact[3].color, "#09a6c2", "岗检只有实际关注项使用琥珀色");
  assert.equal(compact[8].color, "#d99024");
});

test("未识别方向的岗检维度保持中性，不根据分值伪造风险", () => {
  const result = spectrum(
    [{ label: "新维度", value: 100, known: false, attention: false }],
    true,
  );
  assert.equal(result[0].color, "#8491a5");
  assert.equal(result[0].value, 100);
});
