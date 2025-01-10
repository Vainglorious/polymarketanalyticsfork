export const tableStyles = {
  headerButton:
    'text-sm whitespace-normal text-gray-700 w-full justify-start bg-gray-50 hover:bg-gray-100',
  headerButtonEnd:
    'text-sm whitespace-normal text-gray-700 w-full justify-end bg-gray-50 hover:bg-gray-100',
  cell: {
    base: 'text-xs text-gray-700',
    right: 'text-xs text-gray-700 text-right',
    link: 'text-xs text-[#1652f0] hover:text-[#1652f0]/80 underline'
  },
  pnlBadge: (amount: number) =>
    `text-xs font-medium inline-block ${
      amount >= 0 ? 'text-green-700 bg-green-50' : 'text-red-700 bg-red-50'
    } px-2 py-1 rounded-full`,
  statusBadge: (active: boolean) =>
    `px-2 py-1 rounded-full text-xs ${
      active ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
    }`
};
