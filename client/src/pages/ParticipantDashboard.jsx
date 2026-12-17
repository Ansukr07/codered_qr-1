import { Navigate } from 'react-router-dom';
import { useApp } from '../components/AppContext';
import { ViewState } from '../data/i18n';
import { ChristmasNavbar } from '../components/ChristmasNavbar';
import { VillageHub } from '../components/VillageHub';
import { ChallengePage } from '../components/ChallengePage';

export function ParticipantDashboard({ user }) {
  if (!user.onboardingCompleted) return <Navigate to="/profile" replace />;
  return <ParticipantGameHome />;
}

function ParticipantGameHome() {
  const { currentView } = useApp();

  const renderContent = () => {
    switch (currentView) {
      case ViewState.PORTFOLIO:
        return <ChallengePage variant="PORTFOLIO" />;
      case ViewState.ARCADE:
        return <ChallengePage variant="ARCADE" />;
      case ViewState.GALLERY:
        return <ChallengePage variant="GALLERY" />;
      case ViewState.HUB:
      default:
        return <VillageHub />;
    }
  };

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#081712]">
      <ChristmasNavbar />
      <div className="relative flex-1 overflow-hidden">{renderContent()}</div>
    </div>
  );
}
