import {
  PiFile,
  PiFileDoc,
  PiFileImage,
  PiFilePdf,
  PiFileXls,
  PiFileZip,
  PiNotepad,
  PiPresentationChart,
} from "react-icons/pi";
import { useT } from "../i18n/useLanguage";

const FILE_KINDS = {
  txt: { kind: "text", Icon: PiNotepad },
  pdf: { kind: "pdf", Icon: PiFilePdf },
  doc: { kind: "word", Icon: PiFileDoc },
  docx: { kind: "word", Icon: PiFileDoc },
  ppt: { kind: "slides", Icon: PiPresentationChart },
  pptx: { kind: "slides", Icon: PiPresentationChart },
  xls: { kind: "sheet", Icon: PiFileXls },
  xlsx: { kind: "sheet", Icon: PiFileXls },
  jpg: { kind: "image", Icon: PiFileImage },
  jpeg: { kind: "image", Icon: PiFileImage },
  png: { kind: "image", Icon: PiFileImage },
  zip: { kind: "archive", Icon: PiFileZip },
};

const DEFAULT_KIND = { kind: "file", Icon: PiFile };

const fileKind = (name = "") => {
  const extension = name.includes(".") ? name.split(".").pop().toLowerCase() : "";
  return FILE_KINDS[extension] || DEFAULT_KIND;
};

function FileTypeIcon({ name, variant = "inline", className = "" }) {
  const t = useT();
  const { kind, Icon } = fileKind(name);

  return (
    <span
      className={`file-type-icon file-type-icon--${variant} file-type--${kind} ${className}`}
      title={t(`fileTypes.${kind}`)}
      aria-label={t(`fileTypes.${kind}`)}
      role="img"
    >
      <Icon />
    </span>
  );
}

export default FileTypeIcon;
