import { ethers } from "ethers";

const BSC_RPC = "https://bsc-dataseed1.binance.org";
const USDT_CONTRACT = "0x55d398326f99059fF775485246999027B3197955";

const ERC20_ABI = [
  "function balanceOf(address) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function decimals() view returns (uint8)",
];

function getProvider() {
  return new ethers.JsonRpcProvider(BSC_RPC);
}

export async function checkUsdtBalance(walletAddress: string): Promise<string> {
  const provider = getProvider();
  const contract = new ethers.Contract(USDT_CONTRACT, ERC20_ABI, provider);
  const balance = await contract.balanceOf(walletAddress);
  const decimals = await contract.decimals();
  return ethers.formatUnits(balance, decimals);
}

export async function transferUsdtToAdmin(
  fromPrivateKey: string,
  toAddress: string,
  amount: string,
  gasWalletPrivateKey: string
): Promise<{ txHash: string; amount: string }> {
  const provider = getProvider();
  const contract = new ethers.Contract(USDT_CONTRACT, ERC20_ABI, provider);
  const decimals = await contract.decimals();
  const amountWei = ethers.parseUnits(amount, decimals);

  const fromWallet = new ethers.Wallet(fromPrivateKey, provider);
  const fromAddress = fromWallet.address;

  const gasWallet = new ethers.Wallet(gasWalletPrivateKey, provider);
  const gasBalance = await provider.getBalance(fromAddress);

  const contractWithSigner = new ethers.Contract(USDT_CONTRACT, ERC20_ABI, fromWallet);
  const estimatedGas = await contractWithSigner.transfer.estimateGas(toAddress, amountWei);
  const feeData = await provider.getFeeData();
  const gasPrice = feeData.gasPrice || ethers.parseUnits("5", "gwei");
  const gasCost = estimatedGas * gasPrice;

  if (gasBalance < gasCost) {
    const gasToSend = gasCost * 2n;
    const gasTx = await gasWallet.sendTransaction({
      to: fromAddress,
      value: gasToSend,
    });
    await gasTx.wait();
  }

  const tx = await contractWithSigner.transfer(toAddress, amountWei);
  const receipt = await tx.wait();

  return {
    txHash: receipt.hash,
    amount,
  };
}

export async function processWithdrawal(
  withdrawalPrivateKey: string,
  toAddress: string,
  amount: string
): Promise<{ txHash: string; amount: string }> {
  const provider = getProvider();
  const withdrawalWallet = new ethers.Wallet(withdrawalPrivateKey, provider);
  const contract = new ethers.Contract(USDT_CONTRACT, ERC20_ABI, withdrawalWallet);
  const decimals = await contract.decimals();
  const amountWei = ethers.parseUnits(amount, decimals);

  const balance = await contract.balanceOf(withdrawalWallet.address);
  if (balance < amountWei) {
    throw new Error("Insufficient USDT in withdrawal wallet");
  }

  const tx = await contract.transfer(toAddress, amountWei);
  const receipt = await tx.wait();

  return {
    txHash: receipt.hash,
    amount,
  };
}
