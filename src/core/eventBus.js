/**
 * 事件总线：用于模块间通信，支持事件订阅、取消订阅、触发事件、清空所有事件。
 * 五个方法本质上就是围绕 this.events = {} 这个哈希表做增删查的操作
 */
class EventBus {
  constructor() {
    this.events = {};
  }

  /**
   * 订阅事件：当该事件被触发时执行回调，同一个事件可以注册 多个 回调。
   * @param {string} event 事件名
   * @param {Function} callback 回调函数
   * @returns {EventBus} 返回 EventBus 实例
   */
  on(event, callback) {
    // 维护一个 events 对象：key 是事件名，value 是回调数组。
    // 如果该事件名还没有对应的数组，就先创建一个空数组，然后把回调 push 进去。
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(callback);

    return this;
  }
  
  /**
   * 订阅事件：当该事件被触发时执行回调，同一个事件只能注册 一个 回调。
   * @param {string} event 事件名
   * @param {Function} callback 回调函数
   * @returns {EventBus} 返回 EventBus 实例
   */
  once(event, callback) {
    // 创建一个 onceCallback 函数，当该事件被触发时执行回调，然后立即调用 off 取消订阅。
    const onceCallback = (...args) => {
      callback(...args);
      this.off(event, onceCallback);
    };
    // 调用 on 方法订阅事件，使用 onceCallback 作为回调函数。
    // 这样当事件触发时，包装函数执行一次后就自我销毁了。
    return this.on(event, onceCallback);
  }

  /**
   * 取消订阅事件：取消订阅某个事件的回调，如果传入 callback 则取消指定回调，否则取消整个事件的订阅。
   * @param {string} event 事件名
   * @param {Function} callback 回调函数
   * @returns {EventBus} 返回 EventBus 实例
   */
  off(event, callback) {
    // 如果该事件名还没有对应的数组，直接返回 this。
    if (!this.events[event]) return this;

    // 如果没传 callback，则删除整个事件的订阅。
    if (!callback) {
      delete this.events[event];
      return this;
    }

    // 如果传了 callback，则删除指定回调（用 filter 过滤掉引用相等的那个回调，生成一个新数组替换原来的）。
    this.events[event] = this.events[event].filter(cb => cb !== callback);
    
    return this;
  }

  /**
   * 触发事件，支持回调返回值
   * 如果只有一个监听器且有返回值，则返回该值（用于同步获取数据）
   * 如果有多个监听器，返回所有非 undefined 返回值组成的数组
   */
  emit(event, ...args) {
    if (!this.events[event]) return undefined;

    const callbacks = this.events[event];

    // 如果只有一个回调，直接执行并返回结果。
    if (callbacks.length === 1) {
      try {
        return callbacks[0](...args);
      } catch (error) {
        if (typeof console !== 'undefined') {
          console.warn(`[Monitor] EventBus emit "${event}" error:`, error);
        }
      }
      return undefined;
    }

    const results = [];

    // 遍历回调数组，执行每个回调，并收集返回值。
    // 关键点：每个回调都包裹在 try-catch 中，某个回调报错只会打印警告，不会中断后续回调的执行，也不会向外抛出异常
    callbacks.forEach(callback => {
      try {
        const result = callback(...args);
        if (result !== undefined) {
          results.push(result);
        }
      } catch (error) {
        if (typeof console !== 'undefined') {
          console.warn(`[Monitor] EventBus emit "${event}" error:`, error);
        }
      }
    });
    return results.length > 0 ? results : undefined;
  }

  /**
   * 清空所有事件的订阅
   * @returns {EventBus} 返回 EventBus 实例
   */
  clear() { //通常在 SDK 调用 destroy() 销毁时使用，确保不留残余的监听器。
    this.events = {}; // 直接把 events 对象重置为空对象，原来的引用自然被垃圾回收。
    return this;
  }
}

export default new EventBus();