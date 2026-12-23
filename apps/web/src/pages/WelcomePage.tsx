import { useLocation, useNavigate } from "react-router-dom";

import Welcome from "../components/Welcome";
import type { MyTeam } from "../lib/myTeam";
import { useDocumentMeta } from "../lib/useDocumentMeta";

// /welcome: choose or change your club. Home passes the club when one was
// tapped there.
export default function WelcomePage() {
  const navigate = useNavigate();
  const start = (useLocation().state as { team?: MyTeam } | null)?.team;
  useDocumentMeta({ title: "Choose your club", description: "Pick your NRL club and Full Set opens in its colours, with its news first.", path: "/welcome", noindex: true });
  return <Welcome start={start} onDone={() => navigate("/", { replace: true })} />;
}
