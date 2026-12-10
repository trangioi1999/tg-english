/** Empty state for a study mode with nothing to show. */
export default function EmptyBox({ text }) {
  return <div className="card"><div className="empty-box"><b>Không có thẻ nào</b><span>{text}</span></div></div>;
}

/** Question counter and running score of a quiz or typing round, with a progress meter. */
export function QTop({ S }) {
  return (
    <div className="qtop">
      <span className="num">Câu {Math.min(S.i + 1, S.o.length)} / {S.o.length}</span>
      <div className="meter grow"><i style={{ width: (S.i / S.o.length) * 100 + '%' }} /></div>
      <span className="inline"><span className="pill green">Đúng {S.g}</span><span className="pill red">Sai {S.r}</span></span>
    </div>
  );
}
