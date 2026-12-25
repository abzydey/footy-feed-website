import { useLocation, useNavigate } from "react-router-dom";

import Welcome from "../components/Welcome";
import type { MyTeam } from "../lib/myTeam";
import { useDocumentMeta } from "../lib/useDocumentMeta";

// /welcome: choose or change your club. Home passes the club when one was
// tapped there; My teams also passes where to go back to.
export default function WelcomePage() {
  const navigate = useNavigate();
  const state = useLocation().state as { team?: MyTeam; back?: string } | null;
  useDocumentMeta({ title: "Choose your club", description: "Pick your NRL club and Full Set opens in its colours, with its news first.", path: "/welcome", noindex: true });
  return <Welcome start={state?.team} onDone={() => navigate(state?.back ?? "/", { replace: true })} />;
}
