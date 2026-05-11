import client from './client'

export const predict = (claim, model = 'm4') =>
  client.post('/predict', { claim, model }).then(r => r.data)

export const getHistory = (limit = 50) =>
  client.get('/history', { params: { limit } }).then(r => r.data)

export const exportHistory = () =>
  client.post('/history/export').then(r => r.data)
