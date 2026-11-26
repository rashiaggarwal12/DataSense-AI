import { useRef, useState } from "react";
import { Icon } from "../ui/Icons";

export default function UploadZone({ onFile, uploading }) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  const openPicker = () => !uploading && inputRef.current?.click();

  return (
    <div
      className={`ds-dropzone${dragOver ? " active" : ""}${uploading ? " busy" : ""}`}
      onClick={openPicker}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openPicker();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label="Upload a CSV or Excel dataset"
      aria-busy={uploading}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        onFile(e.dataTransfer.files[0]);
      }}
    >
      <div className="ds-drop-icon">
        {uploading ? <span className="ds-spinner" /> : <Icon.Upload />}
      </div>

      <div className="ds-drop-title">
        {uploading
          ? "Reading your dataset…"
          : dragOver
            ? "Drop it right here"
            : "Drop a CSV or Excel file here"}
      </div>

      <div className="ds-drop-browse">
        {uploading ? (
          "Detecting columns and types"
        ) : (
          <>
            or <span>browse files</span> · CSV, XLSX, XLS
          </>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".csv,.xlsx,.xls"
        className="ds-hidden-input"
        onChange={(e) => {
          onFile(e.target.files[0]);
          e.target.value = "";
        }}
        tabIndex={-1}
      />
    </div>
  );
}
