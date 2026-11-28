import { api } from './client'
import type { Statistics } from '../types'

export const statisticsApi = {
  get() {
    return api<Statistics>('/statistics')
  },
}