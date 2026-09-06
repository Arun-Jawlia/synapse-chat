import { store, useAppDispatch, useAppSelector } from "./index";
import {
  sync as syncAction,
  setOnline as setOnlineAction,
  setAway as setAwayAction,
  setOffline as setOfflineAction,
  PresenceUser,
} from "./slices/presenceSlice";

export type PresenceState = {
  users: Record<string, PresenceUser>;
  sync: (data: any) => void;
  setOnline: (id: string) => void;
  setAway: (id: string) => void;
  setOffline: (id: string, lastSeen?: number) => void;
};

export function usePresenceStore(): PresenceState;
export function usePresenceStore<T>(selector?: (state: PresenceState) => T): T;
export function usePresenceStore<T>(selector?: (state: PresenceState) => T): any {
  const dispatch = useAppDispatch();
  const presenceState = useAppSelector((state) => state.presence);

  const methods: PresenceState = {
    ...presenceState,
    sync: (data: any) => dispatch(syncAction(data)),
    setOnline: (id: string) => dispatch(setOnlineAction(id)),
    setAway: (id: string) => dispatch(setAwayAction(id)),
    setOffline: (id: string, lastSeen?: number) =>
      dispatch(setOfflineAction({ id, lastSeen })),
  };

  if (selector) {
    return selector(methods);
  }

  return methods;
}

usePresenceStore.getState = () => {
  const presenceState = store.getState().presence;
  return {
    ...presenceState,
    sync: (data: any) => store.dispatch(syncAction(data)),
    setOnline: (id: string) => store.dispatch(setOnlineAction(id)),
    setAway: (id: string) => store.dispatch(setAwayAction(id)),
    setOffline: (id: string, lastSeen?: number) =>
      store.dispatch(setOfflineAction({ id, lastSeen })),
  };
};
