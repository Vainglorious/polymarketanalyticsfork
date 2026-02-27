export const SEADROP_ADDRESS = (process.env.NEXT_PUBLIC_SEADROP_ADDRESS ||
  '0x00005ea00ac477b1030ce78506496e8c2de24bf5') as `0x${string}`;

export const NFT_CONTRACT_ADDRESS = (process.env
  .NEXT_PUBLIC_NFT_CONTRACT_ADDRESS ||
  '0xa35c9a2b769f3ca670c0f8a4852887ee176ec9e3') as `0x${string}`;

export const FEE_RECIPIENT_ADDRESS = (process.env
  .NEXT_PUBLIC_FEE_RECIPIENT_ADDRESS ||
  '0x0000a26b00c1F0DF003000390027140000fAa719') as `0x${string}`;

export const MINT_PRICE_ETH =
  process.env.NEXT_PUBLIC_MINT_PRICE_ETH || '0.0001';

export const ELITE_TELEGRAM_LINK =
  process.env.NEXT_PUBLIC_ELITE_TELEGRAM_LINK || '';

export const SEADROP_ABI = [
  {
    name: 'mintPublic',
    type: 'function',
    stateMutability: 'payable',
    inputs: [
      { name: 'nftContract', type: 'address' },
      { name: 'feeRecipient', type: 'address' },
      { name: 'minterIfNotPayer', type: 'address' },
      { name: 'quantity', type: 'uint256' }
    ],
    outputs: []
  }
] as const;

export const NFT_ABI = [
  {
    name: 'getMintStats',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'minter', type: 'address' }],
    outputs: [
      { name: 'minterNumMinted', type: 'uint256' },
      { name: 'currentTotalSupply', type: 'uint256' },
      { name: 'maxSupply', type: 'uint256' }
    ]
  }
] as const;
