---
"@ledgerhq/hw-app-eth": patch
---

Retrying with blind signing if there is an error in signTransaction.
For example Nano S model fails with EthNftAppNotSupported error, this way this model could work.
