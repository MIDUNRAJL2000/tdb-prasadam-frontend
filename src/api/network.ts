import { getMockConfig, type MockResource } from './config'

export class ApiError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function simulateNetwork(resource: MockResource) {
  const { minDelayMs, maxDelayMs, failureRate } = getMockConfig(resource)
  await wait(minDelayMs + Math.random() * (maxDelayMs - minDelayMs))
  if (Math.random() < failureRate) {
    throw new ApiError('Network error. Please try again.')
  }
}
