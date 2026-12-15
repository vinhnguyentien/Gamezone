/** Dòng ghi nguồn ảnh theo yêu cầu giấy phép (tác giả, nguồn, giấy phép). */
export default function ImageCredit({ credit, className = "" }) {
  if (!credit) return null;
  return (
    <p className={`muted text-xs ${className}`}>
      {credit.similar ? "Ảnh minh họa (có thể khác mẫu thực tế): " : "Ảnh: "}
      <a href={credit.page} target="_blank" rel="noopener noreferrer" className="underline hover:text-brand">
        {credit.author}
      </a>{" "}
      / {credit.source ?? "Wikimedia Commons"},{" "}
      {credit.licenseUrl ? (
        <a href={credit.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-brand">
          {credit.license}
        </a>
      ) : (
        credit.license
      )}
    </p>
  );
}
