import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'
import { resetMockConfig } from '../api/config'
import { resetMockData } from '../api/db'

afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
  resetMockConfig()
  resetMockData()
})
