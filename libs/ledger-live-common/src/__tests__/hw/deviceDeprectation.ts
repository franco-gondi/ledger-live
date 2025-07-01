import {
  ConnectedDevice,
  DeviceManagementKitBuilder,
  DeviceModelId,
  DeviceSessionId,
} from "@ledgerhq/device-management-kit";
import { LiveConfig } from "@ledgerhq/live-config/LiveConfig";
import { DeviceDeprecationError } from "../../errors";
import { throwErrorWhenDeviceDeprecated } from "../../hw/deviceDeprecation";

describe("throwErrorWhenDeviceDeprecated", () => {
  const mockSessionId: DeviceSessionId = "mockSessionId";
  const mockDeviceManagementKit = new DeviceManagementKitBuilder().build();

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should not throw an error if passDeprecation is true", () => {
    expect(() =>
      throwErrorWhenDeviceDeprecated(mockDeviceManagementKit, mockSessionId, true, "Polkadot"),
    ).not.toThrow();
  });

  it("should not throw an error if no deprecation config is found", () => {
    LiveConfig.setConfig({
      config_nanoapp_polkadot: {
        type: "object",
        default: {
          minVersion: "25.10100.0",
        },
      },
    });
    expect(() =>
      throwErrorWhenDeviceDeprecated(mockDeviceManagementKit, mockSessionId, false, "Polkadot"),
    ).not.toThrow();
  });

  it("should throw a DeviceDeprecationError for errorScreen if the date has passed", () => {
    LiveConfig.setConfig({
      config_nanoapp_polkadot: {
        type: "object",
        default: {
          deviceDeprecated: [
            {
              deviceModelId: "nanoS",

              infoScreen: {
                date: "2025-01-31",
              },
              errorScreen: { date: "2023-01-01" },

              warningClearSigningScreen: {
                date: "2025-10-01",
                features: ["swap"],
                tokenExceptions: ["WINK"],
                deprecatedFlowExceptions: ["stake", "receive"],
              },
            },
          ],
        },
      },
    });

    jest.spyOn(mockDeviceManagementKit, "getConnectedDevice").mockReturnValue({
      modelId: DeviceModelId.NANO_S,
    } as unknown as ConnectedDevice);

    expect(() =>
      throwErrorWhenDeviceDeprecated(mockDeviceManagementKit, mockSessionId, false, "Polkadot"),
    ).toThrow(DeviceDeprecationError);
  });

  it("should throw a DeviceDeprecationError for warningClearSigningScreen if the date has passed", () => {
    LiveConfig.setConfig({
      config_nanoapp_polkadot: {
        type: "object",
        default: {
          deviceDeprecated: [
            {
              deviceModelId: "nanoS",
              warningClearSigningScreen: {
                date: "2023-01-01",
                tokenExceptions: ["WINK"],
                deprecatedFlowExceptions: ["send"],
              },
              errorScreen: { date: "2023-01-01" },
            },
          ],
        },
      },
    });

    jest.spyOn(mockDeviceManagementKit, "getConnectedDevice").mockReturnValue({
      modelId: DeviceModelId.NANO_S,
    } as unknown as ConnectedDevice);

    expect(() =>
      throwErrorWhenDeviceDeprecated(mockDeviceManagementKit, mockSessionId, false, "Polkadot"),
    ).toThrow(DeviceDeprecationError);
  });

  it("should throw a DeviceDeprecationError for infoScreen if the date has passed", () => {
    LiveConfig.setConfig({
      config_nanoapp_polkadot: {
        type: "object",
        default: {
          deviceDeprecated: [
            {
              deviceModelId: "nanoS",
              infoScreen: { date: "2023-01-01" },
              errorScreen: { date: "2023-10-01" },
            },
          ],
        },
      },
    });
    jest.spyOn(mockDeviceManagementKit, "getConnectedDevice").mockReturnValue({
      modelId: DeviceModelId.NANO_S,
    } as unknown as ConnectedDevice);

    expect(() =>
      throwErrorWhenDeviceDeprecated(mockDeviceManagementKit, mockSessionId, false, "Polkadot"),
    ).toThrow(DeviceDeprecationError);
  });

  it("should not throw an error if the device model ID does not match", () => {
    LiveConfig.setConfig({
      config_nanoapp_polkadot: {
        type: "object",
        default: {
          deviceDeprecated: [
            {
              deviceModelId: "flex",
              errorScreen: { date: "2023-01-01" },
            },
          ],
        },
      },
    });
    jest.spyOn(mockDeviceManagementKit, "getConnectedDevice").mockReturnValue({
      modelId: DeviceModelId.NANO_S,
    } as unknown as ConnectedDevice);

    expect(() =>
      throwErrorWhenDeviceDeprecated(mockDeviceManagementKit, mockSessionId, false, "Polkadot"),
    ).not.toThrow();
  });

  it("should handle dependencies for the Exchange app", () => {
    LiveConfig.setConfig({
      config_nanoapp_polkadot: {
        type: "object",
        default: {
          deviceDeprecated: [
            {
              deviceModelId: "nanoS",
              errorScreen: { date: "2023-01-01" },
            },
          ],
        },
      },
    });
    jest.spyOn(mockDeviceManagementKit, "getConnectedDevice").mockReturnValue({
      modelId: DeviceModelId.NANO_S,
    } as unknown as ConnectedDevice);

    expect(() =>
      throwErrorWhenDeviceDeprecated(mockDeviceManagementKit, mockSessionId, false, "Exchange", [
        "polkadot",
      ]),
    ).toThrow(DeviceDeprecationError);
  });
});
