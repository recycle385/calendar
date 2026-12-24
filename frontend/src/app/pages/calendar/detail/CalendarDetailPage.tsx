'use client';

import Link from 'next/link';
import { useCallback, useState } from 'react';

import { getCalendarJoinPath } from "../../../../shared/constants/routes";
import { ReplaceRoute } from "../../../navigation/ReplaceRoute";
import { useCalendarParticipantAccess } from "../../../guards/useCalendarParticipantAccess";
import { useParticipantReconciliation } from "../../../hooks/useParticipantReconciliation";
import { WorkspaceLayout } from "../../components/WorkspaceLayout";
import { ParticipantReconciliationDialog } from "./components/ParticipantReconciliationDialog";
import { buttonClass, panelClass, primaryButtonClass } from "../../../../shared/ui/styles";
import { CalendarDetailWorkspace } from "./components/CalendarDetailWorkspace";

export function CalendarDetailPage({ slug }: { slug: string }) {
  const [isDeleted, setIsDeleted] = useState(false);
  const handleCalendarDeleted = useCallback(() => setIsDeleted(true), []);
  const {
    accessToken,
    authStatus,
    currentUserUuid,
    memberIdentityUnavailable,
    participantSession,
  } = useCalendarParticipantAccess(slug);

  const reconciliation = useParticipantReconciliation({
    slug,
    authStatus,
    accessToken,
    currentUserUuid,
    session: participantSession,
  });

  if (isDeleted) {
    return (
      <WorkspaceLayout>
        <section className="grid min-h-[250px] place-content-center justify-items-center gap-3 text-center text-[#69809f]">
          <h1 className="m-0 text-[22px] font-black text-[#19345d]">
            삭제된 캘린더예요.
          </h1>
          <p className="m-0 leading-[1.65]">
            방장이 캘린더를 삭제해서 더 이상 참여할 수 없어요.
          </p>
          <Link className={`${buttonClass} ${primaryButtonClass}`} href="/">
            홈으로 돌아가기
          </Link>
        </section>
      </WorkspaceLayout>
    );
  }

  if (memberIdentityUnavailable) {
    const message =
      authStatus === "restore-failed"
        ? "네트워크 문제로 회원과 참여 세션을 확인하지 못했어요. 새로고침 후 다시 시도해주세요."
        : "회원과 참여 세션을 확인하고 있어요.";
    return (
      <WorkspaceLayout>
        <section className="grid min-h-[250px] place-content-center text-center text-[#69809f]">
          {message}
        </section>
      </WorkspaceLayout>
    );
  }
  if (!participantSession) return <ReplaceRoute href={getCalendarJoinPath(slug)} />;
  if (reconciliation.isRequired) {
    return (
      <WorkspaceLayout>
        <section
          className={`${panelClass} grid min-h-[320px] place-content-center text-center text-[16px] text-[#69809f]`}
        >
          로그인 전 참여 기록을 확인하고 있어요.
        </section>
        <ParticipantReconciliationDialog
          preview={reconciliation.preview}
          isLoading={reconciliation.isLoading}
          isSubmitting={reconciliation.isSubmitting}
          loadError={reconciliation.loadError}
          actionError={reconciliation.actionError}
          onResolve={reconciliation.resolve}
          onRetry={reconciliation.retry}
          onRecoverAccount={reconciliation.recoverAccountSession}
          onDiscardGuest={reconciliation.discardGuestSession}
        />
      </WorkspaceLayout>
    );
  }

  return (
    <CalendarDetailWorkspace
      slug={slug}
      activeParticipantSession={participantSession}
      accessToken={accessToken}
      currentUserUuid={currentUserUuid}
      onCalendarDeleted={handleCalendarDeleted}
    />
  );
}
