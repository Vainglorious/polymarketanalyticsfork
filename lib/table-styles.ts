export const tableStyles = {
  headerButton:
    'text-xs text-muted-foreground w-full justify-start bg-background hover:bg-transparent px-2',
  headerButtonEnd:
    'text-xs text-muted-foreground w-full justify-end bg-background hover:bg-transparent px-2',
  cell: {
    base: 'text-xs text-gray-900 dark:text-gray-900 max-w-[300px] overflow-hidden text-ellipsis',
    link: 'text-xs text-[#1652f0] hover:text-[#1652f0]/80 underline max-w-[300px] overflow-hidden text-ellipsis',
    right: 'text-right'
  },
  pnlBadge: (amount: number) =>
    `text-xs font-medium inline-block ${
      amount >= 0
        ? 'text-green-600 bg-green-50 dark:bg-green-900/20'
        : 'text-red-600 bg-red-50 dark:bg-red-900/20'
    } px-2 py-1 rounded-full`,
  statusBadge: (active: boolean) =>
    `px-2 py-1 rounded-full text-xs ${
      active
        ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-600'
        : 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-600'
    }`
};
