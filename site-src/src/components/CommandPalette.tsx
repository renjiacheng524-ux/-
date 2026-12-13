import { useEffect, useState } from 'react';
import { Command, Search, Terminal, X } from 'lucide-react';
import { PROFILE } from '@/data/portfolio';
import { soundEngine } from '@/lib/sound';
import type { RobotAction } from '@/components/RobotExpressiveStage';

interface CmdAction {
  title: string;
  hint: string;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onRobotAction,
  onNotify,
  xrayMode,
  onToggleXray,
  muted,
  onToggleMute,
  onOverrideScan,
}: {
  open: boolean;
  onClose: () => void;
  onRobotAction: (a: RobotAction) => void;
  onNotify: (msg: string) => void;
  xrayMode: boolean;
  onToggleXray: () => void;
  muted: boolean;
  onToggleMute: () => void;
  onOverrideScan: () => void;
}) {
  const [query, setQuery] = useState('');
  const [terminalLog, setTerminalLog] = useState<string[]>([
    '嘉诚号控制室 · 输入 help / whoami / blueprint / sound / override 或直接点选下方模块。',
  ]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const pushLog = (line: string) => {
    setTerminalLog((prev) => [...prev.slice(-4), line]);
  };

  const jump = (id: string) => {
    if (id === 'robot-lab') window.dispatchEvent(new Event('rjc:robot'));
    soundEngine.click();
    onClose();
    window.setTimeout(() => {
      const dest = document.getElementById(id);
      if (!dest) return;
      const lenis = (
        window as unknown as { __lenis?: { scrollTo: (el: HTMLElement, opts: { offset: number }) => void } }
      ).__lenis;
      if (lenis) lenis.scrollTo(dest, { offset: -72 });
      else dest.scrollIntoView();
    }, 80);
  };

  const copy = (val: string, label: string) => {
    soundEngine.stamp();
    onClose();
    if (!navigator.clipboard) return onNotify(`请手动复制：${val}`);
    navigator.clipboard.writeText(val).then(
      () => onNotify(`已复制${label}：${val}`),
      () => onNotify(`请手动复制：${val}`),
    );
  };

  const execCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    soundEngine.click();
    setQuery('');

    if (cmd === 'help') {
      pushLog(
        'COMMANDS: whoami | blueprint | xray | sound | lab | dance | wave | contact | override | clear',
      );
      return;
    }
    if (cmd === 'clear') {
      setTerminalLog(['RJC-OS CONSOLE CLEARED.']);
      return;
    }
    if (cmd === 'whoami') {
      pushLog(`ID: ${PROFILE.name} | ${PROFILE.school} ${PROFILE.major} | ${PROFILE.role}`);
      return;
    }
    if (cmd === 'blueprint' || cmd === 'xray') {
      onToggleXray();
      pushLog(`X-RAY CAD BLUEPRINT => ${!xrayMode ? 'ACTIVE' : 'OFF'}`);
      return;
    }
    if (cmd === 'sound' || cmd === 'mute') {
      onToggleMute();
      pushLog(`MUSIC / SFX => ${!muted ? 'MUTED' : 'ENABLED'}`);
      return;
    }
    if (cmd === 'lab') {
      jump('robot-lab');
      return;
    }
    if (cmd === 'dance') {
      onRobotAction('Dance');
      jump('robot-lab');
      return;
    }
    if (cmd === 'wave') {
      onRobotAction('Wave');
      jump('robot-lab');
      return;
    }
    if (cmd === 'contact') {
      jump('contact');
      return;
    }
    if (cmd === 'override') {
      onOverrideScan();
      pushLog('[OVERRIDE ACCEPTED] STUDIO COPPER LASER ARMED.');
      return;
    }

    pushLog(`UNKNOWN CMD "${cmd}" — 输入 help 查看可执行指令。`);
  };

  const commands: CmdAction[] = [
    { title: '跳转：始发站', hint: '#hero', run: () => jump('hero') },
    { title: '跳转：机器人舱', hint: '#robot-lab', run: () => jump('robot-lab') },
    { title: '跳转：机电实验台', hint: '#pavilions', run: () => jump('pavilions') },
    { title: '跳转：石铁大 AI Lab', hint: '#ai-lab', run: () => jump('ai-lab') },
    { title: '跳转：大学四年成长路线', hint: '#roadmap', run: () => jump('roadmap') },
    { title: '跳转：随身笔记', hint: '#manifesto', run: () => jump('manifesto') },
    { title: '跳转：来信', hint: '#contact', run: () => jump('contact') },
    {
      title: '机器人：舞动 (Dance)',
      hint: 'Three.js',
      run: () => {
        jump('robot-lab');
        onRobotAction('Dance');
      },
    },
    {
      title: '机器人：挥手 (Wave)',
      hint: 'Three.js',
      run: () => {
        jump('robot-lab');
        onRobotAction('Wave');
      },
    },
    {
      title: `切换：X-Ray 工程蓝图透视（当前：${xrayMode ? '开启' : '关闭'}）`,
      hint: 'hotkey X',
      run: () => {
        onToggleXray();
        onClose();
      },
    },
    {
      title: `指令：OVERRIDE 全视口光学校准扫描`,
      hint: 'override',
      run: () => {
        onOverrideScan();
        pushLog('[OVERRIDE ACCEPTED] STUDIO COPPER LASER ARMED.');
        onClose();
      },
    },
    { title: `复制微信号 (${PROFILE.wechat})`, hint: 'WeChat', run: () => copy(PROFILE.wechat, '微信号') },
    { title: `复制手机号 (${PROFILE.phone})`, hint: 'Mobile', run: () => copy(PROFILE.phone, '手机号') },
    {
      title: '打开 GitHub 仓库',
      hint: 'GitHub',
      run: () => {
        soundEngine.click();
        onClose();
        window.open(PROFILE.repoUrl, '_blank', 'noopener,noreferrer');
      },
    },
  ];

  const q = query.trim().toLowerCase();
  const filtered = commands.filter((c) => !q || `${c.title} ${c.hint}`.toLowerCase().includes(q));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/68 p-4 backdrop-blur-sm"
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key !== 'Tab') return;
        const items = e.currentTarget.querySelectorAll<HTMLElement>('button,input');
        const first = items[0],
          last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
        if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="嘉诚号控制室"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/12 bg-[#081B38]/96 text-[#E8E6E1] shadow-[0_24px_70px_rgba(0,0,0,0.75)] backdrop-blur-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
          <div className="flex items-center gap-2 font-mono text-xs text-[#B8C7DC]">
            <Terminal className="h-3.5 w-3.5 text-[#FFDA88]" />
            <span>RJC EXPRESS / CONTROL</span>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.click();
              onClose();
            }}
            className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#152D4C] px-2 py-1 font-mono text-[11px] text-[#B8C7DC] hover:text-[#E8E6E1] cursor-pointer"
          >
            <X className="h-3 w-3" /> Esc
          </button>
        </div>

        {/* 终端交互回显区 */}
        <div className="border-b border-white/[0.08] bg-[#051227]/90 px-4 py-2.5 font-mono text-[11px] text-[#D4D2CD] space-y-1">
          {terminalLog.map((line, i) => (
            <div key={i} className="truncate">
              <span className="text-[#FFDA88] mr-2">&gt;</span>
              <span>{line}</span>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            execCommand(query);
          }}
          className="flex items-center gap-2.5 border-b border-white/[0.08] px-4 py-3"
        >
          <Search className="h-4 w-4 text-[#FFDA88]" />
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="敲入指令（whoami / blueprint / sound / override）后回车，或过滤模块..."
            className="w-full bg-transparent font-mono text-xs sm:text-sm text-[#E8E6E1] placeholder-[#93A2B7] outline-none"
          />
          <span className="hidden sm:inline-flex items-center gap-1 rounded border border-white/10 bg-[#152D4C] px-1.5 py-0.5 font-mono text-[10px] text-[#B8C7DC]">
            <Command className="h-2.5 w-2.5" /> ENTER
          </span>
        </form>

        <div className="max-h-64 overflow-y-auto p-2 space-y-1">
          {filtered.map((cmd) => (
            <button
              key={cmd.title}
              type="button"
              onClick={cmd.run}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs sm:text-sm text-[#D4D2CD] hover:bg-white/[0.06] hover:text-[#E8E6E1] transition-colors cursor-pointer"
            >
              <span>{cmd.title}</span>
              <span className="font-mono text-[10px] text-[#93A2B7]">{cmd.hint}</span>
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="py-5 text-center font-mono text-xs text-[#B8C7DC]">
              按 Enter 尝试作为系统命令执行「{query}」
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
