export const ipcChannels = {
  clipboardList: 'clipboard:list',
  clipboardCopy: 'clipboard:copy',
  clipboardPaste: 'clipboard:paste',
  clipboardDelete: 'clipboard:delete',
  clipboardPin: 'clipboard:pin',
  clipboardDragImage: 'clipboard:drag-image',
  settingsGet: 'settings:get',
  settingsUpdate: 'settings:update',
  windowToggle: 'window:toggle',
  windowHide: 'window:hide',
  platformGet: 'platform:get'
} as const;
