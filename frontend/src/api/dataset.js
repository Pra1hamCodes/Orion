import client from './client'

export const getDataset = (params) =>
  client.get('/dataset', { params }).then(r => r.data)

export const getDatasetStats = () =>
  client.get('/dataset/stats').then(r => r.data)

export const exportDataset = () =>
  client.get('/dataset/export', { responseType: 'blob' }).then(r => r.data)

export const getDatasetRow = (id) =>
  client.get(`/dataset/${id}`).then(r => r.data)
