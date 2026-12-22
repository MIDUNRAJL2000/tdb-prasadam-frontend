export type MockResource = 'temples' | 'items' | 'counters' | 'orders' | 'createOrder' | 'cancelOrder'

export interface ResourceConfig {
  minDelayMs: number
  maxDelayMs: number
  failureRate: number
}

const isTest = import.meta.env.MODE === 'test'

function readFailureRateOverride(): number | undefined {
  if (isTest || typeof localStorage === 'undefined') return undefined
  const stored = localStorage.getItem('mock:failureRate')
  if (stored === null) return undefined
  const rate = Number(stored)
  return Number.isFinite(rate) && rate >= 0 && rate <= 1 ? rate : undefined
}

function defaultEntry(): ResourceConfig {
  if (isTest) return { minDelayMs: 0, maxDelayMs: 0, failureRate: 0 }
  return { minDelayMs: 200, maxDelayMs: 1000, failureRate: readFailureRateOverride() ?? 0.1 }
}

function defaultConfig(): Record<MockResource, ResourceConfig> {
  return {
    temples: defaultEntry(),
    items: defaultEntry(),
    counters: defaultEntry(),
    orders: defaultEntry(),
    createOrder: defaultEntry(),
    cancelOrder: defaultEntry(),
  }
}

let config = defaultConfig()

export function getMockConfig(resource: MockResource): ResourceConfig {
  return config[resource]
}

export function setMockConfig(resource: MockResource, changes: Partial<ResourceConfig>) {
  config = { ...config, [resource]: { ...config[resource], ...changes } }
}

export function resetMockConfig() {
  config = defaultConfig()
}
