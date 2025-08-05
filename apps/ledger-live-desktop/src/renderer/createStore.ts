import { configureStore, Middleware } from "@reduxjs/toolkit";
import logger from "~/renderer/middlewares/logger";
import analytics from "~/renderer/middlewares/analytics";
import reducers, { State } from "~/renderer/reducers";

type Props = {
  state?: State;
  dbMiddleware?: Middleware;
};

export default ({ state, dbMiddleware }: Props) => {
  return configureStore({
    reducer: reducers,
    preloadedState: state,
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware({
        serializableCheck: false,
      }).concat(logger, analytics, ...(dbMiddleware ? [dbMiddleware] : [])),
    devTools: __DEV__,
  });
};
