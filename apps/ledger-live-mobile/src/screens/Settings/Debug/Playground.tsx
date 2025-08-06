import React, { useState } from "react";
import { StyleSheet } from "react-native";
import { Flex, Alert, Text } from "@ledgerhq/native-ui";
import NavigationScrollView from "~/components/NavigationScrollView";
import Button from "~/components/Button";
import {
  AlreadySendingApduError,
  DeviceAlreadyConnectedError,
  DeviceDisconnectedBeforeSendingApdu,
  DeviceDisconnectedWhileSendingError,
  DeviceLockedError,
  DeviceNotInitializedError,
  DeviceNotRecognizedError,
  DisconnectError,
  InvalidStatusWordError,
  NoAccessibleDeviceError,
  NoTransportProvidedError,
  OpeningConnectionError,
  OutOfMemoryDAError,
  ReconnectionFailedError,
  SendApduTimeoutError,
  TransportAlreadyExistsError,
  TransportNotSupportedError,
  UnknownDAError,
  UnknownDeviceError,
  UnknownDeviceExchangeError,
  UnsupportedFirmwareDAError,
} from "@ledgerhq/device-management-kit";
import { useTrackDmkErrorsEvents } from "~/analytics/hooks/useTrackDmkErrorsEvents";

export default function DebugPlayground() {
  const errors = [
    new AlreadySendingApduError(),
    new DeviceAlreadyConnectedError(),
    new DeviceDisconnectedBeforeSendingApdu(),
    new DeviceDisconnectedWhileSendingError(),
    new DeviceLockedError(),
    new DeviceNotInitializedError(),
    new DeviceNotRecognizedError(),
    new DisconnectError(),
    new InvalidStatusWordError(),
    new NoAccessibleDeviceError(),
    new NoTransportProvidedError(),
    new OpeningConnectionError(),
    new OutOfMemoryDAError(),
    new ReconnectionFailedError(),
    new SendApduTimeoutError(),
    new TransportAlreadyExistsError(),
    new TransportNotSupportedError(),
    new UnknownDAError(),
    new UnknownDeviceError(),
    new UnknownDeviceExchangeError(),
    new UnsupportedFirmwareDAError(),
  ];
  const [index, setIndex] = useState(0);
  const onPress = () => {
    setIndex(index => (index === errors.length - 1 ? 0 : index + 1));
  };
  useTrackDmkErrorsEvents({ error: errors[index] });
  return (
    <NavigationScrollView>
      <Flex style={styles.root}>
        <Alert
          type="info"
          title="Convenience screen for testing purposes, please leave empty when committing."
        />
        <Text>{errors[index]._tag}</Text>
        <Button mt={4} type={"primary"} event={""} onPress={onPress} title={"Action"} />
      </Flex>
    </NavigationScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    padding: 16,
  },
});
