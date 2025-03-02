export const tableStyles = {
  headerButton:
    'text-sm whitespace-nowrap text-muted-foreground w-full justify-start bg-background hover:bg-muted/10 dark:hover:bg-muted/20',
  headerButtonEnd:
    'text-sm whitespace-nowrap text-muted-foreground w-full justify-end bg-background hover:bg-muted/10 dark:hover:bg-muted/20',
  cell: {
    base: 'text-sm text-foreground/80 dark:text-foreground/90',
    link: 'text-sm text-primary hover:text-primary/80 underline',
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