
import "./AIOrb.css";

export default function AIOrb({ status = "idle" }) {
  return (
    <div className={`ai-orb-scene status-${status}`}>
      <div className="ai-orb-glow" />

      <div className="ai-orb-ring ring-one" />
      <div className="ai-orb-ring ring-two" />

      <div className="ai-orb">
        <div className="ai-orb-core" />
        <div className="ai-orb-highlight" />
        <div className="ai-orb-wave wave-one" />
        <div className="ai-orb-wave wave-two" />
      </div>

      <div className="ai-orb-particles">
        <span />
        <span />
        <span />
        <span />
      </div>

      <div className="ai-orb-label">
        <span className="ai-orb-dot" />
        JARVIS AI · {status}
      </div>
    </div>
  );
}
