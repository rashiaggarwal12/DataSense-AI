import Hero from "./Hero";
import UploadZone from "./UploadZone";
import { Icon } from "../ui/Icons";

export default function Landing({ onFile, onSample, uploading, error }) {
  return (
    <>
    {/* Kept outside .ds-landing: its fade-in transform would otherwise
        trap this position:fixed layer inside the landing box. */}
    <div className="ds-glow" aria-hidden="true">
      <span className="ds-glow-a" />
      <span className="ds-glow-b" />
    </div>

    <div className="ds-landing">
      <Hero />

      <UploadZone onFile={onFile} uploading={uploading} />

      {error && (
        <div className="ds-upload-error" role="alert">
          <Icon.Alert /> {error}
        </div>
      )}

      <button
        className="ds-sample-btn"
        onClick={onSample}
        disabled={uploading}
      >
        No data handy? <span>Try a sample sales dataset →</span>
      </button>
    </div>
    </>
  );
}
