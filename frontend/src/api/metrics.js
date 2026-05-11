import client from './client'

export const getOverview = () => client.get('/metrics/overview').then(r => r.data)
export const getComparison = () => client.get('/metrics/comparison').then(r => r.data)
export const getConfusion = (id) => client.get(`/metrics/confusion/${id}`).then(r => r.data)
export const getRoc = (id) => client.get(`/metrics/roc/${id}`).then(r => r.data)
export const getFolds = (id) => client.get(`/metrics/folds/${id}`).then(r => r.data)
export const getModelDetail = (id) => client.get(`/metrics/${id}`).then(r => r.data)
