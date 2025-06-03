export const tableStyles = {
  headerButton:
    'text-xs text-muted-foreground w-full justify-start bg-background hover:bg-transparent px-2',
  headerButtonEnd:
    'text-xs text-muted-foreground w-full justify-end bg-background hover:bg-transparent px-2',
  cell: {
    base: 'text-xs text-gray-900 dark:text-gray-900 max-w-[300px] overflow-hidden text-ellipsis',
    link: 'text-xs text-off-black hover:text-off-black/80 underline max-w-[300px] overflow-hidden text-ellipsis',
    right: 'text-right'
  },
  pnlBadge: (amount: number) =>
    `text-xs font-medium inline-block ${
      amount >= 0
        ? 'text-data-good bg-data-good/10'
        : 'text-data-bad bg-data-bad/10'
    } px-2 py-1 rounded-full`,
  statusBadge: (active: boolean) =>
    `px-2 py-1 rounded-full text-xs ${
      active
        ? 'bg-data-good/10 text-data-good'
        : 'bg-data-neutral/10 text-data-neutral'
    }`
};
