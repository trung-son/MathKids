import { Fragment, useMemo } from 'react';
import { formatReply, mathDisplay } from '../../domain/ai/format.js';

/**
 * Một dòng: chữ thường / chữ đậm / phép tính (hiển thị như văn bản – không bao giờ chèn HTML của AI).
 * Phép tính dài được xuống dòng trước dấu phép tính (màn hình 360 px không bị tràn).
 */
function Inline({ segs }) {
  return segs.map((s, i) => {
    if (s.kind === 'strong') return <strong key={i}>{s.text}</strong>;
    if (s.kind === 'math') {
      const m = mathDisplay(s.text);
      return <span key={i} className={m.long ? 'ai-math ai-math--long' : 'ai-math'}>{m.text}</span>;
    }
    return <Fragment key={i}>{s.text}</Fragment>;
  });
}

/** Câu trả lời của Trợ lý AI: đoạn văn, danh sách, chữ đậm, phép tính được làm nổi bật. */
export default function AiRichText({ text }) {
  const blocks = useMemo(() => formatReply(text), [text]);
  return (
    <div className="ai-rich">
      {blocks.map((b, i) => {
        if (b.type === 'p') {
          return (
            <p key={i}>
              {b.lines.map((segs, j) => (
                <Fragment key={j}>{j > 0 && <br />}<Inline segs={segs} /></Fragment>
              ))}
            </p>
          );
        }
        const List = b.type === 'ol' ? 'ol' : 'ul';
        return <List key={i}>{b.items.map((segs, j) => <li key={j}><Inline segs={segs} /></li>)}</List>;
      })}
    </div>
  );
}
