export interface Shortcut {
  keys: string;
  action: string;
  description: string;
}

export const shortcuts: Shortcut[] = [
  {
    keys: 'Ctrl+Z',
    action: 'undo',
    description: '撤销',
  },
  {
    keys: 'Ctrl+Shift+Z',
    action: 'redo',
    description: '重做',
  },
  {
    keys: 'Ctrl+C',
    action: 'copy',
    description: '复制',
  },
  {
    keys: 'Ctrl+V',
    action: 'paste',
    description: '粘贴',
  },
  {
    keys: 'Delete',
    action: 'delete',
    description: '删除',
  },
  {
    keys: 'Ctrl+G',
    action: 'group',
    description: '成组',
  },
  {
    keys: 'Ctrl+Shift+G',
    action: 'ungroup',
    description: '解组',
  },
  {
    keys: 'Ctrl+L',
    action: 'lock',
    description: '锁定',
  },
  {
    keys: 'Ctrl+Shift+L',
    action: 'unlock',
    description: '解锁',
  },
  {
    keys: 'Ctrl+A',
    action: 'selectAll',
    description: '全选',
  },
  {
    keys: 'Ctrl+S',
    action: 'save',
    description: '保存',
  },
  {
    keys: 'Ctrl+E',
    action: 'export',
    description: '导出',
  },
];
