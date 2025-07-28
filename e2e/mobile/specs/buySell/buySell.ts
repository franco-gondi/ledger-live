/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { setEnv } from "@ledgerhq/live-env";
import { BuySell } from "@ledgerhq/live-common/e2e/models/BuySell";
import { ApplicationOptions } from "page";
import { Provider } from "@ledgerhq/live-common/e2e/enum/Provider";
import { getParentAccountName } from "@ledgerhq/live-common/lib/e2e/enum/Account";

setEnv("DISABLE_TRANSACTION_BROADCAST", true);

const liveDataCommand = (currencyApp: { name: string }, index: number) => (userdataPath?: string) =>
  CLI.liveData({
    currency: currencyApp.name,
    index,
    add: true,
    appjson: userdataPath,
  });

async function beforeAllFunction(options: ApplicationOptions) {
  await app.init({
    userdata: options.userdata,
    speculosApp: options.speculosApp,
    cliCommands: options.cliCommands,
  });
  await app.portfolio.waitForPortfolioPageToLoad();
}

export async function runNavigateToBuyFromPortfolioPageTest(
  buySell: BuySell,
  provider: Provider,
  tmsLinks: string[],
  tags: string[],
) {
  describe("Buy / Sell flow from portfolio page - LLM", () => {
    const { crypto, fiat, operation, amount } = buySell;

    beforeAll(async () => {
      await beforeAllFunction({
        userdata: "skip-onboarding",
        speculosApp: crypto.currency.speculosApp,
        cliCommands: [liveDataCommand(crypto.currency.speculosApp, crypto.index)],
      });
    });

    tmsLinks.forEach(tmsLink => $TmsLink(tmsLink));
    tags.forEach(tag => $Tag(tag));
    test(`Buy / Sell [${crypto.currency.name}] asset from portfolio page`, async () => {
      await app.transferMenuDrawer.open();
      await app.transferMenuDrawer.navigateToBuy();
      await app.buySell.expectBuySellScreenToBeVisible("Buy");
      await app.buySell.chooseAssetIfNotSelected(crypto);
    });
  });
}
export async function runNavigateToBuyFromAccountPageTest(
  buySell: BuySell,
  provider: Provider,
  tmsLinks: string[],
  tags: string[],
) {
  describe("Navigate to Buy / Sell flow from portfolio page - LLM", () => {
    const { crypto, fiat, operation, amount } = buySell;

    beforeAll(async () => {
      await beforeAllFunction({
        userdata: "skip-onboarding",
        speculosApp: crypto.currency.speculosApp,
        cliCommands: [liveDataCommand(crypto.currency.speculosApp, crypto.index)],
      });
    });

    tmsLinks.forEach(tmsLink => $TmsLink(tmsLink));
    tags.forEach(tag => $Tag(tag));
    test(`Navigate to Buy / Sell [${crypto.currency.name}] asset from account page`, async () => {
      await app.accounts.openViaDeeplink();
      await app.accounts.goToAccountByName(getParentAccountName(crypto));
      if (crypto.tokenType) {
        await app.account.navigateToTokenInAccount(crypto);
      }
      await app.account.tapBuy();
      await app.buySell.expectBuySellScreenToBeVisible("Buy");
      await app.buySell.chooseAssetIfNotSelected(crypto, true);
    });
  });
}
