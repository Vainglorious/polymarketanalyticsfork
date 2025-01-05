export const tableStyles = {
  headerButton:
    'text-sm whitespace-normal text-white w-full justify-start bg-black hover:bg-black',
  headerButtonEnd:
    'text-sm whitespace-normal text-white w-full justify-end bg-black hover:bg-black',
  cell: {
    base: 'text-xs text-white',
    right: 'text-xs text-white text-right',
    link: 'text-xs text-orange-500 hover:text-orange-400 underline'
  },
  pnlBadge: (amount: number) =>
    `text-xs font-medium inline-block ${
      amount >= 0 ? 'text-green-300 bg-green-900' : 'text-red-300 bg-red-900'
    } px-2 py-1 rounded-full`,
  statusBadge: (active: boolean) =>
    `px-2 py-1 rounded-full text-xs ${
      active ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'
    }`
};
