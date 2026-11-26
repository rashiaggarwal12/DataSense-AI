import ReactMarkdown from "react-markdown";
import { Icon } from "../ui/Icons";
import { useTypewriter } from "../../utils/motion";

function TypedMarkdown({ text, animate }) {
  const { shown, done } = useTypewriter(text, animate);
  return (
    <div className={`ds-markdown${done ? "" : " typing"}`}>
      <ReactMarkdown>{shown}</ReactMarkdown>
    </div>
  );
}

// label=null renders the markdown without the callout chrome, for
// responses that are entirely an AI explanation.
export default function InsightBlock({ text, label = "Key insight", animate = true }) {
  if (!text) return null;

  if (label === null) return <TypedMarkdown text={text} animate={animate} />;

  return (
    <div className="ds-insight">
      <div className="ds-insight-header">
        <Icon.Bulb />
        {label}
      </div>
      <TypedMarkdown text={text} animate={animate} />
    </div>
  );
}
