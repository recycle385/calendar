import { apiRequest } from '../../../shared/api/httpClient'
import { getCalendarApiPath } from '../../../shared/constants/routes'
import type { AnalyzeVoteRequest, AnalyzeVoteResponse } from '../model/types'

export function analyzeVoteResult(
  slug: string,
  payload: AnalyzeVoteRequest,
  participantToken: string,
) {
  return apiRequest<AnalyzeVoteResponse>(`${getCalendarApiPath(slug)}/analysis`, {
    method: 'POST',
    body: payload,
    token: participantToken,
    auth: 'participant',
  })
}
