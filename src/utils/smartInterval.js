/**
 * SmartInterval
 * - 根据业务时段/高峰时段/低频时段自动调整轮询间隔
 * - 提供 callback、dispose、performRefresh
 *
 * 用法示例：
 * const si = new SmartInterval({
 *   businessHours: ['08:00', '22:00'],
 *   peakHours: ['09:00-12:00', '14:00-16:00'],
 *   offHours: ['22:00', '08:00'],
 *   onTick: async () => { ...你的刷新逻辑... }
 * });
 *
 * // 强制立即执行一次并重置下一次调度
 * si.performRefresh();
 *
 * // 不再需要时
 * si.dispose();
 */

class SmartInterval {
  /**
   * @param {Object} options
   * @param {[string,string]} options.businessHours - ['HH:mm','HH:mm'] 业务时段
   * @param {string[]} options.peakHours - ['HH:mm-HH:mm', ...] 高峰时段，可跨天
   * @param {[string,string]} options.offHours - ['HH:mm','HH:mm'] 低频时段（通常为业务时段的补集，可跨天）
   * @param {function(): (void|Promise<void>)} options.onTick - 回调函数
   * @param {boolean} [options.immediate=true] - 实例化后是否立即执行一次
   */
  constructor({
    businessHours = ['08:00', '22:00'],
    peakHours = ['09:00-12:00', '14:00-16:00'],
    offHours = ['22:00', '08:00'],
    onTick,
    immediate = true,
  } = {}) {
    if (typeof onTick !== 'function') {
      throw new Error('onTick (callback) is required and must be a function');
    }

    this.onTick = onTick;
    this.disposed = false;
    this.timer = null;

    // 解析配置为分钟
    this.businessRange = SmartInterval.#parsePairToRange(businessHours);
    this.offRange = SmartInterval.#parsePairToRange(offHours);
    this.peakRanges = peakHours.map((s) => SmartInterval.#parseHyphenRange(s));

    // 立即执行一次或直接进入调度
    if (immediate) {
      this.performRefresh();
    } else {
      this.#scheduleNext();
    }
  }

  /** 公开方法：强制立即执行一次 callback，并在完成后重新调度 */
  async performRefresh() {
    if (this.disposed) return;
    this.#clearTimer();
    try {
      await this.onTick();
    } catch (err) {
      // 防止异常中断后续调度
      console.error('[SmartInterval] onTick error:', err);
    } finally {
      if (!this.disposed) this.#scheduleNext();
    }
  }

  /** 公开方法：销毁，停止后续调度 */
  dispose() {
    this.disposed = true;
    this.#clearTimer();
  }

  // ====== 内部调度逻辑 ======

  #clearTimer() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  #scheduleNext() {
    if (this.disposed) return;

    const now = new Date();
    const nowMin = SmartInterval.#hmToMinutes(
      now.getHours().toString().padStart(2, '0') +
        ':' +
        now.getMinutes().toString().padStart(2, '0')
    );

    const intervalMs = this.#getCurrentIntervalMs(nowMin);
    const msToBoundary = this.#msUntilNextBoundary(now);

    // 为了在区间边界切换频率，采用 “下一次执行 = min(当前间隔, 到边界时间)”
    const nextDelay = Math.min(intervalMs, msToBoundary);

    this.timer = setTimeout(async () => {
      if (this.disposed) return;
      try {
        await this.onTick();
      } catch (err) {
        console.error('[SmartInterval] onTick error:', err);
      } finally {
        if (!this.disposed) this.#scheduleNext();
      }
    }, nextDelay);
  }

  #getCurrentIntervalMs(nowMin) {
    if (SmartInterval.#isInAnyRange(nowMin, this.peakRanges)) {
      return 1 * 6 * 1000; // 1 分钟
    }
    if (SmartInterval.#isInRange(nowMin, this.offRange)) {
      return 60 * 60 * 1000; // 60 分钟
    }
    if (SmartInterval.#isInRange(nowMin, this.businessRange)) {
      return 5 * 1 * 1000; // 5 分钟
      return 5 * 60 * 1000; // 5 分钟
    }
    // 理论上不会到这里（offHours 通常覆盖非业务时段），保底按低频处理
    return 60 * 60 * 1000;
  }

  /**
   * 计算到“下一次边界（任一时段起/止）”的毫秒数
   * 确保在边界附近及时切换频率
   */
  #msUntilNextBoundary(now) {
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const boundaries = [];

    // 所有候选边界（分钟值）：业务 start/end、低频 start/end、所有高峰 start/end
    const pushRangeBoundaries = (range) => {
      boundaries.push(range.start);
      boundaries.push(range.end);
    };

    pushRangeBoundaries(this.businessRange);
    pushRangeBoundaries(this.offRange);
    this.peakRanges.forEach(pushRangeBoundaries);

    // 计算从当前分钟到这些边界中最近未来边界的“分钟距离”，考虑跨天
    const nextBoundaryDeltaMin = boundaries
      .map((b) => SmartInterval.#deltaForwardMinutes(nowMin, b))
      .filter((d) => d > 0) // 边界恰好等于当前分钟时，算下一天同一边界
      .sort((a, b) => a - b)[0] ?? 24 * 60; // 没有更近边界则 24h

    // 将“到最近边界的分钟数”转换为毫秒，补上到下一分钟起点的秒差
    const seconds = now.getSeconds();
    const ms = now.getMilliseconds();
    const msToNextMinute = (60 - seconds) * 1000 - ms; // 到下一整分钟
    if (nextBoundaryDeltaMin === 0) return msToNextMinute; // 理论上不会发生，因为已过滤 >0

    // 如果边界在 N 分钟后，且当前不在整分钟起点，需要 + (N-1)分钟 + 到下一整分钟
    return nextBoundaryDeltaMin * 60 * 1000 - (seconds * 1000 + ms);
  }

  // ====== 静态工具方法 ======

  /**
   * 'HH:mm' -> 分钟（0..1439）
   */
  static #hmToMinutes(hm) {
    const [h, m] = hm.split(':').map((v) => parseInt(v, 10));
    return (h * 60 + m) % (24 * 60);
  }

  /**
   * ['HH:mm','HH:mm'] -> {start,end}
   */
  static #parsePairToRange([start, end]) {
    return { start: this.#hmToMinutes(start), end: this.#hmToMinutes(end) };
  }

  /**
   * 'HH:mm-HH:mm' -> {start,end}
   */
  static #parseHyphenRange(str) {
    const [s, e] = str.split('-');
    return { start: this.#hmToMinutes(s), end: this.#hmToMinutes(e) };
  }

  /**
   * 判断 nowMin 是否在一个范围内（[start, end)，支持跨天）
   * - 若 end >= start：普通区间 [start, end)
   * - 若 end < start：跨天区间 [start, 24h) ∪ [0, end)
   */
  static #isInRange(nowMin, { start, end }) {
    if (start === end) {
      // 退化为“全天”
      return true;
    }
    if (end > start) {
      return nowMin >= start && nowMin < end;
    }
    // 跨天
    return nowMin >= start || nowMin < end;
  }

  static #isInAnyRange(nowMin, ranges) {
    return ranges.some((r) => this.#isInRange(nowMin, r));
  }

  /**
   * 从 a 分钟到 b 分钟向前（未来方向）的差值（0..1440）
   * 例如：a=1380(23:00), b=60(01:00) -> 120
   */
  static #deltaForwardMinutes(a, b) {
    const day = 24 * 60;
    const d = (b - a + day) % day;
    return d;
  }
}

export default SmartInterval;

// ======= 快速自测（可注释掉） =======
// const si = new SmartInterval({
//   businessHours: ['08:00', '22:00'],
//   peakHours: ['09:00-12:00', '14:00-16:00'],
//   offHours: ['22:00', '08:00'],
//   onTick: () => console.log('tick', new Date().toLocaleString()),
//   immediate: true,
// });
