"use client";

import { type PledgeFormatted } from "@/schemas/UserPatreon";
import {
  type FC,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

interface PledgesProviderProps {
  children: React.ReactNode;
  data: PledgeFormatted[] | null;
}

interface PledgesContextState {
  pledges: PledgeFormatted[] | undefined;
}

export const PledgesContext = createContext<PledgesContextState>(
  {} as PledgesContextState,
);

export function usePledgesState(): PledgesContextState {
  return useContext(PledgesContext);
}

export const PledgesProvider: FC<PledgesProviderProps> = ({
  children,
  data,
}) => {
  const [pledges, setPledges] = useState<PledgeFormatted[]>();

  useEffect(() => {
    if (!data) return;

    setPledges(data);
  }, [data]);

  const context = useMemo(() => ({ pledges }), [pledges]);

  return (
    <PledgesContext.Provider value={context}>
      {children}
    </PledgesContext.Provider>
  );
};
