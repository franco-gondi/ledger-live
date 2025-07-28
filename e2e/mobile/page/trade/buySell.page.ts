/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { AccountType, getParentAccountName } from "@ledgerhq/live-common/e2e/enum/Account";

export default class BuySellPage {
  cryptoCurrencySelector = "crypto-amount-option-button";
  cryptoAccountSelector = "account-details";
  currencyRow = (currencyId: string) => `currency-row-${currencyId}`;

  @Step("Expect Buy / Sell screen to be visible")
  async expectBuySellScreenToBeVisible(page: "Buy" | "Sell") {
    await waitWebElementByTestId(this.cryptoCurrencySelector);
    await detoxExpect(getWebElementsByIdAndText("",page === "Buy" ? "You will pay" : "You will sell")).toExist();
  }

  @Step("Select currency")
  async selectCurrency(currencyId: string) {
    const id = this.currencyRow(currencyId);
    await waitForElementById(id);
    await tapById(id);
  }
  
  @Step("Choose crypto asset if not selected")
  async chooseAssetIfNotSelected(account: AccountType, preSelectedAsset: boolean = false) {
    await waitWebElementByTestId(this.cryptoCurrencySelector);
    if (preSelectedAsset) {
      jestExpect(await getWebElementText(this.cryptoCurrencySelector)).toBe(account.currency.ticker);
      jestExpect(await getWebElementText(this.cryptoAccountSelector)).toBe(getParentAccountName(account));
    } else {
      await tapWebElementByTestId(this.cryptoCurrencySelector);
      await this.selectCurrency(account.currency.id);
      await this.selectCurrency(account.currency.id);
      await app.common.selectAccount(account);
      jestExpect(await getWebElementText(this.cryptoCurrencySelector)).toBe(account.currency.ticker);
      jestExpect(await getWebElementText(this.cryptoAccountSelector)).toBe(getParentAccountName(account));
    }
  }
}
