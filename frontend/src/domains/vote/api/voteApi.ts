import { apiRequest } from '../../../shared/api/httpClient'
import { getCalendarApiPath } from '../../../shared/constants/routes'
import type {
  GetParticipantVotesResponse,
  GetVoteStatusResponse,
  SubmitVoteRequest,
  SubmitVoteResponse,
} from '../model/types'

export function submitVotes(slug: string, payload: SubmitVoteRequest, participantToken: string) {
  return apiRequest<SubmitVoteResponse>(`${getCalendarApiPath(slug)}/votes`, {
    method: 'POST',
    body: payload,
    token: participantToken,
    auth: 'participant',
  })
}

export function getVoteStatus(slug: string) {
  return apiRequest<GetVoteStatusResponse>(`${getCalendarApiPath(slug)}/votes`)
}

export function getParticipantVotes(slug: string, participantUuid: string) {
  return apiRequest<GetParticipantVotesResponse>(
    `${getCalendarApiPath(slug)}/votes/${participantUuid}`,
  )
}
