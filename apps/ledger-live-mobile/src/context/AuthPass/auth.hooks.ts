import { useCallback, useRef, useState, useEffect } from "react";
import { AppState, Platform } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import * as Keychain from "react-native-keychain";
import type { Privacy } from "~/reducers/types";
import { privacySelector } from "~/reducers/settings";
import { isLockedSelector, biometricsErrorSelector, authModalOpenSelector } from "~/reducers/auth";
import {
  initializeAuthState,
  setLocked,
  setBiometricsError,
  setAuthModalOpen,
  lock as lockAction,
  unlock as unlockAction,
} from "~/actions/auth";

interface UsePrivacyInitializationProps {
  privacy: Privacy | null | undefined;
  setPrivacy: (_: Privacy) => void;
}

// If privacy has never been set, set to the correct values
export function usePrivacyInitialization({ privacy, setPrivacy }: UsePrivacyInitializationProps) {
  return useCallback(async () => {
    if (!privacy) {
      const biometricsType = await Keychain.getSupportedBiometryType();
      setPrivacy({
        hasPassword: false,
        biometricsType,
        biometricsEnabled: false,
      });
    }
  }, [privacy, setPrivacy]);
}

interface UseAppStateHandlerProps {
  isPasswordLockBlocked: boolean;
  lock: () => void;
}

export function useAppStateHandler({ isPasswordLockBlocked, lock }: UseAppStateHandlerProps) {
  const [appState, setAppState] = useState<string>(AppState.currentState || "");

  // The state lifecycle differs between iOS and Android. This is to prevent FaceId from triggering an inactive state and looping.
  const isBackgrounded = (state: string) => {
    const isAppInBackground =
      Platform.OS === "ios" ? state === "background" : state.match(/inactive|background/);
    return isAppInBackground;
  };

  // If the app reopened from the background, lock the app
  const handleAppStateChange = useCallback(
    (nextAppState: string) => {
      // do not lock if triggered by a deep link flow
      if (isBackgrounded(appState) && nextAppState === "active" && !isPasswordLockBlocked) {
        lock();
      }
      setAppState(nextAppState);
    },
    [appState, isPasswordLockBlocked, lock],
  );

  return { handleAppStateChange };
}

export function useAuthState({ closeAllDrawers }: { closeAllDrawers: () => void }) {
  const dispatch = useDispatch();
  const mounted = useRef<boolean>(false);
  const [skipLockCount, setSkipLockCount] = useState<number>(0);

  const isLocked = useSelector(isLockedSelector);
  const biometricsError = useSelector(biometricsErrorSelector);
  const authModalOpen = useSelector(authModalOpenSelector);
  const privacy = useSelector(privacySelector);

  useEffect(() => {
    if (privacy !== null && privacy !== undefined) {
      dispatch(initializeAuthState({ privacy }));
    }
    // disable exhaustive-deps to prevent password requirement immediately after setting
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setIsLocked = useCallback(
    (locked: boolean) => {
      dispatch(setLocked(locked));
    },
    [dispatch],
  );

  const setBiometricsErrorAction = useCallback(
    (error: Error | null) => {
      dispatch(setBiometricsError(error));
    },
    [dispatch],
  );

  const setAuthModalOpenAction = useCallback(
    (open: boolean) => {
      dispatch(setAuthModalOpen(open));
    },
    [dispatch],
  );

  const lock = useCallback(() => {
    if (!privacy?.hasPassword || skipLockCount) return;

    closeAllDrawers();

    dispatch(lockAction());
  }, [privacy, skipLockCount, closeAllDrawers, dispatch]);

  const unlock = useCallback(() => {
    dispatch(unlockAction());
  }, [dispatch]);

  return {
    isLocked,
    biometricsError,
    authModalOpen,
    mounted,
    setIsLocked,
    setBiometricsError: setBiometricsErrorAction,
    setAuthModalOpen: setAuthModalOpenAction,
    setSkipLockCount,
    lock,
    unlock,
  };
}
