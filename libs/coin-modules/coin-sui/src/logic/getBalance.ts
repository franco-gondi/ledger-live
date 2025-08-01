import { getAllBalancesCached } from "../network";
import { Balance } from "@ledgerhq/coin-framework/api/types";
import { toSuiAsset } from "../network/sdk";

export async function getBalance(address: string): Promise<Balance[]> {
  const balances = await getAllBalancesCached(address);
  return balances.map(({ coinType, totalBalance }) => ({
    value: BigInt(totalBalance),
    asset: toSuiAsset(coinType),
  }));
}
