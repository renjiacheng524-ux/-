import { useRef, useEffect, useState } from 'react';
import { X, Download, ArrowRight } from 'lucide-react';
import train from './train.webp';

export const stops = [
  ['hero', '始发站', '石'],
  ['pavilions', '实验台', '试'],
  ['ai-lab', 'AI Lab', '研'],
  ['robot-lab', '机器人舱', '机'],
  ['manifesto', '笔记本', '记'],
  ['contact', '来信', '信'],
];
const stampColors = ['#b55346', '#276877', '#b06019', '#324e89', '#805766', '#c44230'];

async function drawTicket(canvas: HTMLCanvasElement, visited: number[], date: string) {
  const ctx = canvas.getContext('2d')!;
  const shot = new Image();
  shot.src = train;
  await Promise.all([shot.decode(), document.fonts.ready]);
  const dark = '#172c46';
  ctx.fillStyle = '#fff2d8';
  ctx.fillRect(0, 0, 1200, 884);
  ctx.fillStyle = dark;
  ctx.fillRect(0, 0, 1200, 86);
  function type(
    text: string,
    x: number,
    y: number,
    font: string,
    color = dark,
    align: CanvasTextAlign = 'left',
  ) {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
  }
  type('嘉 诚 号    /    纪 念 车 票', 48, 56, 'bold 30px sans-serif', '#ffe5a3');
  type('RJC EXPRESS     No. 0626', 1152, 55, '27px monospace', '#fff9e8', 'right');
  const height = shot.naturalHeight;
  ctx.drawImage(shot, 0, 0, shot.naturalWidth, height, 0, 86, 690, 388);
  const shade = ctx.createLinearGradient(0, 0, 388, 0);
  shade.addColorStop(0, '#04132f97');
  shade.addColorStop(1, '#04132f00');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 86, 388, 388);
  type('任嘉诚', 34, 286, '81px Brush,serif', '#fffbeb');
  type('REN JIACHENG', 48, 335, '26px monospace', '#ffdf92');
  type('石家庄', 740, 200, 'bold 57px serif');
  type('SHIJIAZHUANG', 742, 241, '23px monospace');
  type('→', 938, 201, '50px sans-serif', '#b84c27');
  type('云上', 1150, 200, 'bold 57px serif', dark, 'right');
  type('CLOUDS', 1150, 241, '23px monospace', dark, 'right');
  type(date, 744, 337, '36px monospace');
  type('窗 边 座    /    01 车   06 A', 744, 408, 'bold 26px sans-serif');
  ctx.strokeStyle = '#635949';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 10]);
  ctx.beginPath();
  ctx.moveTo(0, 481);
  ctx.lineTo(1200, 481);
  ctx.stroke();
  ctx.setLineDash([]);
  type('沿 途 集 章', 48, 549, 'bold 26px sans-serif');
  type(
    visited.length + ' / 6     ' + (visited.length === 6 ? 'COMPLETE' : 'STATIONS'),
    1150,
    549,
    '25px monospace',
    dark,
    'right',
  );
  stops.forEach(([, title, mark], i) => {
    const has = visited.includes(i),
      ink = has ? stampColors[i] : '#bbb39f';
    ctx.save();
    ctx.translate(135 + i * 186, 661);
    ctx.rotate(has ? [-0.13, 0.15, -0.2, 0.08, -0.14, 0.14][i] : 0);
    ctx.strokeStyle = ink;
    ctx.lineWidth = has ? 4 : 2;
    if (!has) ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.stroke();
    if (has) {
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 66, 0, Math.PI * 2);
      ctx.stroke();
      type('★  0' + (i + 1) + '  ★', 0, -34, '15px sans-serif', ink, 'center');
      type(mark, 0, 24, 'bold 51px serif', ink, 'center');
      type('RJC  EXPRESS', 0, 47, '11px monospace', ink, 'center');
    } else type('0' + (i + 1), 0, 10, '28px monospace', ink, 'center');
    ctx.restore();
    type(title, 135 + i * 186, 780, '24px sans-serif', dark, 'center');
  });
  type('rjcdw666.cc.cd   /   愿我们在下一站相遇', 48, 849, '23px monospace');
  ctx.fillStyle = dark;
  for (let i = 0; i < 70; i++) ctx.fillRect(800 + 5 * i, 818, 1 + ((i * i * 3 + i) % 4), 38);
}

export function TicketDialog({ visited, close }: { visited: number[]; close: () => void }) {
  const modal = useRef<HTMLDialogElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false),
    [failed, setFailed] = useState(false);
  const [date] = useState(() => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Shanghai' }));
  const next = stops.find((_, i) => !visited.includes(i));
  useEffect(() => {
    const dialog = modal.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  useEffect(() => {
    drawTicket(canvas.current!, visited, date)
      .then(() => setReady(true))
      .catch(() => setFailed(true));
  }, [visited, date]);
  function save() {
    const a = document.createElement('a');
    a.href = canvas.current!.toDataURL('image/png');
    a.download = 'RJC-' + date + '.png';
    a.click();
  }
  return (
    <dialog
      className="ticket-modal"
      ref={modal}
      onCancel={close}
      aria-label="我的纪念车票"
      onClick={(e) => {
        if (e.currentTarget === e.target) close();
      }}
    >
      <div>
        <button className="exit-pass" aria-label="关闭车票" onClick={close}>
          <X size={21} />
        </button>
        <canvas
          ref={canvas}
          width="1200"
          height="884"
          aria-label={'嘉诚号车票，已收集 ' + visited.length + ' 枚印章'}
        />
        <p role="status">
          {failed
            ? '车票绘制失败，请重新打开。'
            : next
              ? '每停靠一站，车票就多一枚印章。进度保存在本机。'
              : '六站的印章都集齐了，谢谢你陪我走完这一路。'}
        </p>
        <div className="pass-actions">
          <button className="boarding" disabled={!ready} onClick={save}>
            <Download size={18} /> 保存车票
          </button>
          <a href={'#' + (next?.[0] ?? 'hero')} onClick={close}>
            {next ? '前往' + next[1] : '返回始发站'} <ArrowRight size={17} />
          </a>
        </div>
      </div>
    </dialog>
  );
}
