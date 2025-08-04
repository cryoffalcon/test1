import { BigNumber, Wallet, ethers } from "ethers";
import { TDepositOrder, TOrder } from "../config/type";
import dotenv from "dotenv";
import ERC20ABI from "../abi.json";
import { logText } from "../utils/utils";
dotenv.config();
export let depositOrders: TDepositOrder[] = [];

export const provider = new ethers.providers.JsonRpcProvider(
  process.env.RPC_URL
);
const signer = new Wallet(process.env.ADMNIN_WALLET_PVKEY!, provider);
export const UsdtContract = new ethers.Contract(
  process.env.USDT!,
  ERC20ABI,
  signer
);

// export async function checkDepositOrder() {
//   try {
//     const currentTimestamp = Date.now();
//     const expiredOrders = depositOrders.filter(
//       (order) => order.createdAt + 30 * 60 * 1000 < currentTimestamp
//     );
//     expiredOrders.forEach((order) =>
//       depositOrders.splice(depositOrders.indexOf(order), 1)
//     );
//     expiredOrders.forEach(async (order) => {
//       const { orderId, status } = order;
//       await DepositoOrder.updateOne({ orderId }, { status: "expired" });
//     });
//     const awaitingOrders = [...depositOrders];
//     for (let i = 0; i < awaitingOrders.length; i++) {
//       const order = awaitingOrders[i];
//       if (order.status === "awaiting") {
//         const depositAmount = await UsdtContract.balanceOf(order.payInAddress);
//         console.log(
//           depositAmount,
//           "deposit amount ",
//           order.orderId,
//           ethers.utils.parseUnits("15", "6")
//         );
//         if (depositAmount.gt(ethers.utils.parseUnits("15", "6"))) {
//           order.depositedAmount = Number(
//             ethers.utils.formatUnits(depositAmount, "mwei")
//           );
//           order.status = "confirmed";
//           depositOrders[
//             depositOrders.findIndex((val) => val.orderId === order.orderId)
//           ] = order;
//           await updateOrderStatus(order);
//         }
//       }
//     }

//     const depositedOrders = depositOrders.filter(
//       (order) => order.status === "confirmed"
//     );
//     depositedOrders.forEach(async (order) => {
//       depositOrders.splice(depositOrders.indexOf(order), 1);
//     });
//     for (let j = 0; j < depositedOrders.length; j++) {
//       const order = depositedOrders[j];
//       const signer = new Wallet(order.pvKey, provider);
//       const adminWallet = new Wallet(
//         process.env.ADMNIN_WALLET_PVKEY!,
//         provider
//       );
//       const tokenContract = new ethers.Contract(
//         process.env.USDT!,
//         ERC20ABI,
//         signer
//       );
//       const [feeData, balance] = await Promise.all([
//         provider.getFeeData(),
//         tokenContract.balanceOf(signer.address),
//       ]);
//       console.log(
//         feeData,
//         balance,
//         signer.address,
//         BigNumber.from(process.env.GAS_LIMIT!).mul(feeData.maxFeePerGas!)
//       );
//       if (balance.gt("1000")) {
//         const result1 = await adminWallet.sendTransaction({
//           to: signer.address,
//           value: BigNumber.from(process.env.GAS_LIMIT!).mul(
//             feeData.maxFeePerGas!
//           ),
//         });
//         await result1.wait();
//         console.log(feeData.maxFeePerGas, "feeData");
//         const result = await tokenContract.transfer(
//           adminWallet.address,
//           balance,
//           {
//             gasLimit: process.env.GAS_LIMIT,
//             maxFeePerGas: feeData.maxFeePerGas,
//           }
//         );
//         depositOrders.splice(
//           depositOrders.findIndex((val) => val.orderId === order.orderId),
//           1
//         );
//         await updateOrderStatus({
//           ...order,
//           txHash: result.hash,
//           status: "success",
//         });
//       }
//     }
//   } catch (e) {
//     logText(e);
//   }
// }
// export function run() {
//   setInterval(checkDepositOrder, 30 * 1000);
// }

export async function withdraw(order: TOrder) {
  try {
    const signer = new Wallet(order.walletKey, provider);
    const adminWallet = new Wallet(process.env.ADMNIN_WALLET_PVKEY!, provider);
    const tokenContract = new ethers.Contract(
      process.env.USDT!,
      ERC20ABI,
      signer
    );
    const [feeData, balance] = await Promise.all([
      provider.getFeeData(),
      tokenContract.balanceOf(signer.address),
    ]);
    console.log(
      feeData,
      balance,
      signer.address,
      BigNumber.from(process.env.GAS_LIMIT!).mul(feeData.maxFeePerGas!)
    );
    if (balance.gt("1000")) {
      const result1 = await adminWallet.sendTransaction({
        to: signer.address,
        value: BigNumber.from(process.env.GAS_LIMIT!).mul(
          feeData.maxFeePerGas!
        ),
      });
      await result1.wait();
      console.log(feeData.maxFeePerGas, "feeData");
      const result = await tokenContract.transfer(
        adminWallet.address,
        balance,
        {
          gasLimit: process.env.GAS_LIMIT,
          maxFeePerGas: feeData.maxFeePerGas,
        }
      );
    }
  } catch (e) {
    logText("widthraw fiailed " + order.orderId + ":" + e);
  }
}
export default {
  // run,
  // checkDepositOrder,
  depositOrders,
  withdraw,
};
