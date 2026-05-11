import client from './client'

export const getAnalyticsAll = () => client.get('/analytics/all').then(r => r.data)
export const getAnalyticsOverview = () => client.get('/analytics/overview').then(r => r.data)
export const getLabelDist = () => client.get('/analytics/label-distribution').then(r => r.data)
export const getKeywords = () => client.get('/analytics/keywords').then(r => r.data)
export const getClaimLength = () => client.get('/analytics/claim-length').then(r => r.data)
export const getTemporal = () => client.get('/analytics/temporal').then(r => r.data)
export const getSourceAnalysis = () => client.get('/analytics/source-analysis').then(r => r.data)
export const getModelAgreement = () => client.get('/analytics/model-agreement').then(r => r.data)
export const getCalibration = () => client.get('/analytics/confidence-calibration').then(r => r.data)
