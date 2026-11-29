export default function ExportMenu({ path }: { path: string }) {
  const q = encodeURIComponent(path);
  return (
    <div className="export">
      <span className="muted">Export</span>
      <a className="chip small" href={`/api/whyd?path=${q}&export=json`}>
        JSON
      </a>
      <a className="chip small" href={`/api/whyd?path=${q}&export=links`}>
        Links (.txt)
      </a>
    </div>
  );
}
