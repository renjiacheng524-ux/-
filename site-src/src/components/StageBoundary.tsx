import { Component, type ReactNode } from 'react';

export class StageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="status" className="p-8 text-center text-sm text-zinc-300">
        3D 预览暂不可用，其他内容可以正常浏览。
      </div>
    );
  }
}
