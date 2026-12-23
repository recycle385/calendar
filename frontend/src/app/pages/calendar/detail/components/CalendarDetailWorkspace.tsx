import { useQuery } from "@tanstack/react-query";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import {
  calendarDetailQuery,
  getDaysUntilCalendarDate,
} from "../../../../../domains/calendar";
import { participantsQuery, type ParticipantSession } from "../../../../../domains/participant";
import {
  participantVotesQuery,
  useVoteDateSelection,
  useVoteEditor,
  VoteDetailAside,
  VotePanel,
  VoteStatusPanel,
  voteStatusQuery,
} from "../../../../../domains/vote";
import { useParticipantVoteAction } from "../../../../hooks/useParticipantVoteAction";
import {
  buttonClass,
  panelClass,
  secondaryButtonClass,
} from "../../../../../shared/ui/styles";
import { WorkspaceLayout } from "../../../components/WorkspaceLayout";
import { CalendarHero } from "./CalendarHero";
import { DetailAside } from "./DetailAside";
import { DetailTabRail, type DetailTab } from "./DetailTabRail";
import { ParticipantsPanel } from "./ParticipantsPanel";
import { SettingsPanel } from "./SettingsPanel";
import { useCalendarRealtime } from "../hooks/useCalendarRealtime";
import { useUnsavedVoteNavigationWarning } from "../hooks/useUnsavedVoteNavigationWarning";
import { VoteAnalysisPanel } from "../../../../../domains/analysis";

const DETAIL_TABS: DetailTab[] = ["vote", "status", "participants", "settings"];

interface CalendarDetailWorkspaceProps {
  slug: string;
  activeParticipantSession: ParticipantSession;
  accessToken: string | null;
  currentUserUuid: string | null;
  onCalendarDeleted: () => void;
}
export function CalendarDetailWorkspace({
  slug,
  activeParticipantSession,
  accessToken,
  currentUserUuid,
  onCalendarDeleted,
}: CalendarDetailWorkspaceProps) {
  const searchParams = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const requestedDetailTab: DetailTab =
    requestedTab && DETAIL_TABS.includes(requestedTab as DetailTab)
      ? (requestedTab as DetailTab)
      : "vote";

  const calendarQuery = useQuery(calendarDetailQuery(slug));
  const participants = useQuery(participantsQuery(slug));
  const voteStatus = useQuery(voteStatusQuery(slug));
  const ownVotes = useQuery(participantVotesQuery(slug, activeParticipantSession.participantUuid));
  const realtime = useCalendarRealtime(
    slug,
    activeParticipantSession.participantToken,
    activeParticipantSession.participantUuid,
    onCalendarDeleted,
  );
  const submitParticipantVotes = useParticipantVoteAction({
    slug,
    session: activeParticipantSession,
    currentUserUuid,
    mainAccessToken: accessToken,
  });
  const editorSessionKey = `${slug}:${activeParticipantSession.participantUuid}`;
  const voteEditor = useVoteEditor({
    sourceKey: editorSessionKey,
    voteStatus: voteStatus.data?.voteStatus,
    ownVotes: ownVotes.data?.votes,
  });
  const voteDateSelection = useVoteDateSelection(voteEditor.enabledDates);

  useUnsavedVoteNavigationWarning(voteEditor.state.isDirty);

  const calendar = calendarQuery.data?.calendar;
  const liveCalendar =
    calendar && realtime.isClosed ? { ...calendar, is_closed: true } : calendar;
  const isHost = Boolean(
    accessToken &&
    liveCalendar?.hostParticipantUuid ===
      activeParticipantSession.participantUuid,
  );
  const isVotingClosed = Boolean(
    liveCalendar &&
    (liveCalendar.is_closed ||
      getDaysUntilCalendarDate(liveCalendar.vote_end_date) < 0),
  );
  const tab: DetailTab = isVotingClosed
    ? "status"
    : requestedDetailTab === "settings" && !isHost
      ? "vote"
      : requestedDetailTab;
  function changeTab(nextTab: DetailTab) {
    if (nextTab === tab) return;
    const url = new URL(window.location.href);
    url.search = nextTab === "vote" ? "" : new URLSearchParams({ tab: nextTab }).toString();
    window.history.pushState(null, "", url);
  }

  return (
    <WorkspaceLayout
      sideContent={
        tab === "vote" ? (
          <VoteDetailAside
            participants={participants.data?.participants ?? []}
            participantsCount={participants.data?.count ?? 0}
            selectedDate={voteDateSelection.selectedDate}
            voteStatus={voteEditor.enabledDates}
            onSelectDate={voteDateSelection.setSelectedDate}
            onViewParticipants={() => changeTab("participants")}
            analysisContent={
              <VoteAnalysisPanel
                slug={slug}
                participantToken={activeParticipantSession.participantToken}
                embedded
              />
            }
          />
        ) : (
          <>
            <DetailAside
              calendar={liveCalendar}
              participants={participants.data?.participants ?? []}
              voteStatus={voteStatus.data?.voteStatus ?? []}
              onlineUsers={realtime.onlineUsers}
              connectionState={realtime.connectionState}
              showRecommendations={tab !== "status"}
            />

            {tab === "status" && (
              <VoteAnalysisPanel
                slug={slug}
                participantToken={activeParticipantSession.participantToken}
              />
            )}
          </>
        )
      }
    >
      <Link
        className="my-[7px] mb-3.5 inline-flex items-center gap-[3px] text-[13px] font-extrabold text-[#5c83ba]"
        href="/calendars"
      >
        <ChevronLeft size={17} /> 내 캘린더로 돌아가기
      </Link>
      {calendarQuery.isPending ? (
        <section
          className={`${panelClass} grid min-h-[250px] place-content-center text-[#69809f]`}
        >
          캘린더를 불러오는 중이에요.
        </section>
      ) : calendarQuery.isError || !liveCalendar ? (
        <section
          className={`${panelClass} grid min-h-[250px] place-content-center justify-items-center gap-3 text-center text-[#69809f]`}
        >
          <h1 className="m-0 text-[22px] font-black text-[#19345d]">
            캘린더 정보를 불러오지 못했어요.
          </h1>
          <button
            className={`${buttonClass} ${secondaryButtonClass}`}
            type="button"
            onClick={() => void calendarQuery.refetch()}
          >
            다시 시도
          </button>
        </section>
      ) : (
        <>
          <CalendarHero
            calendar={liveCalendar}
            slug={slug}
            connectionState={realtime.connectionState}
          />
          <div
            className={
              isVotingClosed
                ? "mt-4"
                : "mt-4 grid grid-cols-[150px_minmax(0,1fr)] gap-4 max-[800px]:grid-cols-1"
            }
          >
            {!isVotingClosed && (
              <DetailTabRail
                activeTab={tab}
                isHost={isHost}
                onChange={changeTab}
              />
            )}
            <section className="min-w-0">
              {tab === "vote" && (
                <VotePanel
                  isClosed={isVotingClosed}
                  enabledDates={voteEditor.enabledDates}
                  enabledDateSet={voteEditor.enabledDateSet}
                  sourceDataReady={voteEditor.sourceDataReady}
                  participantsCount={participants.data?.count ?? 0}
                  voteNotification={realtime.voteNotification}
                  selectedDate={voteDateSelection.selectedDate}
                  loading={
                    (!voteStatus.data && voteStatus.isPending) ||
                    (!ownVotes.data && ownVotes.isPending)
                  }
                  loadError={Boolean(
                    (voteStatus.isError && !voteStatus.data) ||
                    (ownVotes.isError && !ownVotes.data),
                  )}
                  refetchError={Boolean(
                    (voteStatus.isRefetchError && voteStatus.data) ||
                    (ownVotes.isRefetchError && ownVotes.data),
                  )}
                  state={voteEditor.state}
                  dispatch={voteEditor.dispatch}
                  onRetry={() => {
                    void Promise.all([
                      voteStatus.refetch(),
                      ownVotes.refetch(),
                    ]);
                  }}
                  onSelectDate={voteDateSelection.setSelectedDate}
                  onSubmit={submitParticipantVotes}
                />
              )}
              {tab === "status" && (
                <VoteStatusPanel
                  voteStatus={voteStatus.data?.voteStatus ?? []}
                  participantsCount={participants.data?.count ?? 0}
                  loading={voteStatus.isPending || participants.isPending}
                />
              )}
              {tab === "participants" && (
                <ParticipantsPanel
                  slug={slug}
                  participants={participants.data?.participants ?? []}
                  session={activeParticipantSession}
                  currentUserUuid={currentUserUuid}
                  hostUuid={liveCalendar.hostParticipantUuid}
                  isHost={isHost}
                  accessToken={accessToken}
                  onlineUsers={realtime.onlineUsers}
                  connectionState={realtime.connectionState}
                />
              )}
              {tab === "settings" && isHost && (
                <SettingsPanel
                  calendar={liveCalendar}
                  accessToken={accessToken!}
                  participantUuid={activeParticipantSession.participantUuid}
                />
              )}
            </section>
          </div>
        </>
      )}
    </WorkspaceLayout>
  );
}
