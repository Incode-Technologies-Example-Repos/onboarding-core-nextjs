'use client';
import { useState } from "react";
import { Box, Button, Paper, Stack, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { FaceAuth } from "./face-auth";
import { Incode, type SessionType } from "./incode";

type DemoShellProps = {
  baseUrl: string;
};

function DemoShell({ baseUrl }: DemoShellProps) {
  const [flow, setFlow] = useState<"onboarding" | "face-auth" | null>(null);
  const [session, setSession] = useState<SessionType | null>(null);
  const [onboardingStatus, setOnboardingStatus] = useState("Idle");

  const startOnboarding = async () => {
    setOnboardingStatus("Starting onboarding session...");

    const response = await fetch("/api/start", { method: "GET" });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.message || "Unable to start onboarding session");
    }

    setSession(data);
    setOnboardingStatus("Onboarding session started.");
  };

  return (
    <Stack spacing={3}>
      <Paper elevation={2} sx={{ p: 2 }}>
        <Stack spacing={1}>
          <Typography variant="subtitle2" color="text.secondary">
            Select flow
          </Typography>
          <ToggleButtonGroup
            value={flow}
            exclusive
            onChange={(_, nextFlow) => {
              setFlow(nextFlow);
            }}
            color="primary"
            size="small"
          >
            <ToggleButton value="onboarding">Onboarding</ToggleButton>
            <ToggleButton value="face-auth">Face authentication</ToggleButton>
          </ToggleButtonGroup>
        </Stack>
      </Paper>

      {flow ? (
        <Box key={flow}>
          {flow === "onboarding" ? (
            <Stack spacing={2}>
              <Button
                variant="contained"
                onClick={() =>
                  startOnboarding().catch((error: Error) => {
                    setOnboardingStatus(error.message);
                  })
                }
              >
                {session ? "Start new onboarding session" : "Start onboarding"}
              </Button>
              <Typography color="text.secondary">{onboardingStatus}</Typography>
              {session && <Incode session={session} baseUrl={baseUrl} />}
            </Stack>
          ) : (
            <FaceAuth baseUrl={baseUrl} />
          )}
        </Box>
      ) : (
        <Typography color="text.secondary">
          Choose a flow to begin.
        </Typography>
      )}
    </Stack>
  );
}

export { DemoShell };
