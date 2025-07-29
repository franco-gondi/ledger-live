export default class SettingsHelpPage {
  exportLogsRowId = "export-logs-row";
  clearCacheRowId = "clear-cache-row";
  modalTitleId = "modal-title";
  clearCacheButtonId = "clear-cache-button";

  ledgerSupportRowId = (url: string) => `ledger-support-row-${url}`;

  @Step("expect Ledger Support URL to be correct")
  async expectLedgerSupportUrlToBeCorrect(url: string) {
    const id = this.ledgerSupportRowId(url);
    await detoxExpect(getElementById(id)).toBeVisible();
  }

  @Step("Click on Export Logs Row")
  async clickOnExportLogsRow() {
    await waitForElementById(this.exportLogsRowId);
    await tapById(this.exportLogsRowId);
  }

  @Step("Click on Clear Cache Row")
  async clickOnClearCacheRow() {
    await waitForElementById(this.clearCacheRowId);
    await tapById(this.clearCacheRowId);
  }

  @Step("Check Clear Cache Modal is displayed")
  async checkClearCacheModalIsDisplayed() {
    await detoxExpect(getElementById(this.modalTitleId)).toBeVisible();
    const modalTitle = await getTextOfElement(this.modalTitleId);
    jestExpect(modalTitle.toLowerCase()).toBe("clear cache");
  }

  @Step("Click on Clear Cache Button")
  async clickOnClearCacheButton() {
    await waitForElementById(this.clearCacheButtonId);
    await tapById(this.clearCacheButtonId);
  }
}
