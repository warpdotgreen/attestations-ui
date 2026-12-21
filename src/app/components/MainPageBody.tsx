"use client";

import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { defaultWagmiConfig } from "@web3modal/wagmi";
import { base, mainnet } from "viem/chains";
import { WagmiProvider } from "wagmi";
import Section from "./Section";
import { ChallengeResponse, OverviewResponse, VALIDATOR_COUNT } from "../models";
import { AttestationGridComponent } from "./AttestationGridComponent";
import { Suspense, useEffect, useState } from "react";
import ValidatorIndexInput from "./ValidatorIndexInput";
import { createWeb3Modal } from "@web3modal/wagmi/react";
import EVMAttestationCreationComponent from "./EVMAttestationCreationComponent";
import ChiaAttestationCreationComponent from "./ChiaAttestationCreationComponent";
import AttestationVerificationComponent from "./AttestationVerificationComponent";

const metadata = {
  name: 'warp.green Attestations',
  description: 'warp.green Attestations web app',
  url: 'https://attestations.warp.green',
  icons: ['https://attestations.warp.green/warp-green-icon.png'],
}

const chains = [mainnet, base] as const

const WALLETCONNECT_PROJECT_ID = '9c147cfe8197435ab6fdc893d09c10e2';
export const config = defaultWagmiConfig({
  chains,
  projectId: WALLETCONNECT_PROJECT_ID,
  metadata,
  ssr: false
})

const queryClient = new QueryClient()


createWeb3Modal({
  wagmiConfig: config,
  projectId: WALLETCONNECT_PROJECT_ID,
  themeMode: 'dark',
  themeVariables: {
    '--w3m-font-family': 'var(--font-inter)',
    '--w3m-border-radius-master': '2px',
    '--w3m-accent': '#8064dd',
    '--w3m-color-mix': '#000',
    '--w3m-color-mix-strength': 35,
  },
})

export default function MainPageBody() {
  // Required for GreenWeb
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).Buffer = Buffer
    }
  }, [])

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <Suspense>
          <ActualMainBody />
        </Suspense>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

const VALIDATOR_INDEX_KEY = 'validatorIndex-v2';

function SelectValidatorPrompt() {
  return (
    <p className="text-center text-yellow-500 pt-4">
      Select your validator index above. Validator numbers changed after the 2026-12-16 rekey.
    </p>
  );
}

function ActualMainBody() {
  // No default: each validator must pick their number (numbering changed in the 2026-12-16
  // rekey), so nobody signs as another validator by accident.
  const [validatorIndex, setValidatorIndexInt] = useState<number | null>(null);
  useEffect(() => {
    // New storage key: indexes saved before the rekey use the old numbering and would select
    // the wrong validator now. Only a valid index saved under the new key is restored.
    const stored = window.localStorage.getItem(VALIDATOR_INDEX_KEY);
    const storedIndex = stored === null ? NaN : parseInt(stored, 10);
    if (Number.isInteger(storedIndex) && storedIndex >= 0 && storedIndex < VALIDATOR_COUNT) {
      setValidatorIndexInt(storedIndex);
    }
  }, []);

  const setValidatorIndex = (validatorIndex: number) => {
    window.localStorage.setItem(VALIDATOR_INDEX_KEY, validatorIndex.toString());
    setValidatorIndexInt(validatorIndex);
  };

  const { data, refetch } = useQuery({
    queryKey: ['mainPage_attestations'],
    queryFn: async () => await fetch(`${process.env.NEXT_PUBLIC_API_URL}overview`).then((res) => res.json()),
    enabled: true,
    refetchInterval: 5 * 60 * 1000,
  });

  const response: OverviewResponse | null = data ?? null;
  const currentChallenge: ChallengeResponse | null = response !== null ? response.week_infos[0].challenge_info : null;

  const [timeLeft, setTimeLeft] = useState('...');
  useEffect(() => {
    const time_delta = (currentChallenge?.week ?? 13) <= 12 ? 7 : 7 * 4;
    const targetDate = currentChallenge?.created_at
      ? new Date(parseInt(currentChallenge.created_at) * 1000 + time_delta * 24 * 60 * 60 * 1000)
      : null;

    const interval = setInterval(() => {
      const now = new Date();
      const difference = (targetDate?.getTime() ?? 0) - now.getTime();
      if (difference <= 0 || targetDate === null) {
        setTimeLeft("...");
      } else {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / 1000 / 60) % 60);
        const seconds = Math.floor((difference / 1000) % 60);
        setTimeLeft(`Next challenge in: ${days}d ${hours}h ${minutes}m ${seconds}s`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [currentChallenge?.created_at, currentChallenge?.week]);

  return <div className="mt-8 mb-16">
    <Section
      title={currentChallenge !== null ? currentChallenge.week <= 12 ? `Current Challenge for Week ${currentChallenge.week}` : `Current Challenge for Weeks ${currentChallenge.week}-${currentChallenge.week + 3}` : 'Current Challenge'}
    >
      <p className="text-md font-semibold mt-4">Challenge:</p>
      <p className="text-md text-center">{currentChallenge?.challenge ?? "Loading..."}</p>
      <p className="text-md font-semibold mt-4">Generated at:</p>
      <p className="text-md text-center">{currentChallenge?.created_at ? new Date(parseInt(currentChallenge?.created_at ?? 0) * 1000).toLocaleString() : "Loading..."}</p>
      <p className="text-md text-center">{timeLeft}</p>
      <p className="text-md font-semibold mt-2">Time Proof:</p>
      <p className="text-md text-center break-words">{currentChallenge?.time_proof ?? "Loading..."}</p>
    </Section>
    <Section title="XCH Attestations Overview">
      <AttestationGridComponent data={response} for_chain="chia" />
    </Section>
    <Section title="Submit XCH Attestation">
      <ValidatorIndexInput validatorIndex={validatorIndex} setValidatorIndex={setValidatorIndex} />
      {validatorIndex === null ? <SelectValidatorPrompt /> : (
        <ChiaAttestationCreationComponent response={response} validatorIndex={validatorIndex} refetch={refetch} />
      )}
    </Section>
    <Section title="EVM Attestations Overview">
      <AttestationGridComponent data={response} for_chain="evm" />
    </Section>
    <Section title="Submit EVM Attestation">
      <ValidatorIndexInput validatorIndex={validatorIndex} setValidatorIndex={setValidatorIndex} />
      {validatorIndex === null ? <SelectValidatorPrompt /> : (
        <EVMAttestationCreationComponent validatorIndex={validatorIndex} response={response} refetch={refetch} />
      )}
    </Section>
    <Section title="Verify Attestations">
      <p>You can verify that the attestations displayed as green are valid by clicking below.</p>
      <AttestationVerificationComponent response={response} />
    </Section>
  </div>;
}
