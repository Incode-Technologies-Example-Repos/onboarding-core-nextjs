'use client';
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

type AuthResult = {
  message: string;
  isValid: boolean;
  identityId?: string;
};

type FaceAuthProps = {
  baseUrl: string;
};

function FaceAuth({ baseUrl }: FaceAuthProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<{ close: () => void } | null>(null);
  const [identityId, setIdentityId] = useState("");
  const [sessionToken, setSessionToken] = useState("");
  const [status, setStatus] = useState<string>("Idle");
  const [isStartingSession, setIsStartingSession] = useState(false);
  const [result, setResult] = useState<AuthResult | null>(null);

  useEffect(() => {
    if (!sessionToken || !identityId || !window.OnBoarding || !containerRef.current) {
      return;
    }

    setStatus("Starting face authentication...");
    setResult(null);

    const sdk = window.OnBoarding.create({ apiURL: baseUrl });

    const start = async () => {
      await sdk.initialize();

      widgetRef.current?.close();
      containerRef.current!.innerHTML = "";

      widgetRef.current = sdk.renderAuthFace(containerRef.current!, {
        session: { token: sessionToken },
        authHint: identityId,
        onSuccess: async () => {
        try {
          setStatus("Validating result...");
          const response = await fetch("/api/auth/results", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token: sessionToken, identityId }),
          });
          const data = (await response.json()) as AuthResult;
          if (!response.ok) {
            throw new Error(data.message || "Authentication validation failed");
          }
          setResult(data);
          setStatus(data.message);
        } catch (error: any) {
          setStatus("Authentication validation failed");
          setResult({
            message: error?.message || "Authentication validation failed",
            isValid: false,
          });
        }
      },
        onError: (error: any) => {
          setStatus("Face authentication failed");
          setResult({
            message: error?.message || "Face authentication failed",
            isValid: false,
          });
        },
      });
    };

    start().catch((error: any) => {
      setStatus("Face authentication failed");
      setResult({
        message: error?.message || "Face authentication failed",
        isValid: false,
      });
    });

    return () => {
      widgetRef.current?.close();
      widgetRef.current = null;
    };
  }, [baseUrl, identityId, sessionToken]);

  const startAuth = async () => {
    setStatus("Starting session...");
    setResult(null);
    setIsStartingSession(true);

    try {
      const response = await fetch("/api/auth/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identityId }),
      });
      const data = (await response.json()) as { token?: string; message?: string };

      if (!response.ok) {
        throw new Error(data.message || "Unable to start authentication session");
      }

      if (!data.token) {
        throw new Error("Session token missing from auth start response");
      }

      setSessionToken(data.token);
    } finally {
      setIsStartingSession(false);
    }
  };

  return (
    <Card variant="outlined">
      <CardContent>
        <Stack spacing={3}>
          <Stack spacing={1}>
            <Typography variant="h6">Face authentication</Typography>
            <Typography variant="body2" color="text.secondary">
              Enter the Identity ID and start a session to launch auth face capture.
            </Typography>
          </Stack>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ alignItems: { sm: "flex-end" } }}>
            <TextField
              fullWidth
              label="Identity ID"
              value={identityId}
              onChange={(event) => setIdentityId(event.target.value)}
              placeholder="Enter identityId"
            />
            <Button
              variant="contained"
              disabled={!identityId || isStartingSession}
              onClick={() =>
                startAuth().catch((error: Error) => {
                  setStatus("Failed to start session");
                  setResult({ message: error.message, isValid: false });
                  setIsStartingSession(false);
                })
              }
            >
              {sessionToken ? "Start new session" : "Start face auth"}
            </Button>
          </Stack>

          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <Typography variant="body2" color="text.secondary">
              Status:
            </Typography>
            <Chip
              size="small"
              label={status}
              color={result ? (result.isValid ? "success" : "error") : "default"}
              variant={result ? "filled" : "outlined"}
            />
          </Stack>

          {result && (
            <Alert severity={result.isValid ? "success" : "error"}>
              {result.message}
              {result.identityId ? ` (identityId: ${result.identityId})` : ""}
            </Alert>
          )}

          <Box ref={containerRef} className="incode-sdk-surface" sx={{ borderRadius: 1, overflow: "hidden" }} />
        </Stack>
      </CardContent>
    </Card>
  );
}

export { FaceAuth };
