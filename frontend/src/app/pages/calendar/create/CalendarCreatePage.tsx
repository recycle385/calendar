'use client';

import { getCalendarDetailPath } from '../../../../shared/constants/routes'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'

import { calendarKeys, createCalendar } from '../../../../domains/calendar'
import { setParticipantSession } from '../../../../domains/participant'
import { useAuth } from '../../../providers/AuthProvider'
import { LoginRequired, WorkspaceLayout } from '../../components/WorkspaceLayout'
import { CreateAside } from './components/CreateAside'
import { CreateCalendarForm } from './components/CreateCalendarForm'
import { rememberCreatedCalendarShare } from './model/createdCalendarShare'
import { calendarSchema, type CalendarForm } from './model/calendarForm'

export function CalendarCreatePage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { accessToken, status, user, userUuid } = useAuth()
  const form = useForm<CalendarForm>({
    resolver: zodResolver(calendarSchema),
    defaultValues: {
      title: '',
      description: '',
      hostNickname: user?.nickname ?? '',
      vote_start_date: '',
      vote_end_date: '',
      start_date: '',
      end_date: '',
    },
  })
  const createMutation = useMutation({
    mutationFn: (values: CalendarForm) => createCalendar({
      ...values,
      description: values.description || undefined,
    }, accessToken!),
    onSuccess: (result) => {
      setParticipantSession(result.calendar.slug, {
        participantToken: result.participantToken,
        participantUuid: result.calendar.hostParticipantUuid,
        linkedUserUuid: userUuid,
      })
      void queryClient.invalidateQueries({ queryKey: calendarKeys.myRoot() })
      void queryClient.invalidateQueries({ queryKey: calendarKeys.joinedRoot() })
      rememberCreatedCalendarShare(result.calendar.slug, result.shareUrl)
      router.replace(getCalendarDetailPath(result.calendar.slug))
    },
  })

  if (status === 'restoring') return <WorkspaceLayout><section className="grid min-h-[250px] place-content-center text-[#69809f]">로그인 상태를 확인하고 있어요.</section></WorkspaceLayout>
  if (status !== 'authenticated' || !accessToken) return <WorkspaceLayout><LoginRequired /></WorkspaceLayout>

  const onSubmit = (values: CalendarForm) => createMutation.mutate(values)

  return (
    <WorkspaceLayout
      title="캘린더 만들기"
      description="모임의 기본 정보를 입력하고 참여 링크를 만들어보세요."
      sideContent={<CreateAside />}
    >
      <CreateCalendarForm
        form={form}
        isPending={createMutation.isPending}
        hasRequestError={createMutation.isError}
        onSubmit={onSubmit}
      />
    </WorkspaceLayout>
  )
}
