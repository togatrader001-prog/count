import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Container, Paper, Stack, TextField, Typography } from '@mui/material';
import { apiBaseURL, authClient } from './auth-client';
import type { ChangeEvent } from 'react';

function App() {
  const [count, setCount] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [countMessage, setCountMessage] = useState('');
  const [incrementing, setIncrementing] = useState(false);
  const sessionResult = authClient.useSession();
  const signedInUserId = sessionResult.data?.user.id;
  const currentUserId = useRef(signedInUserId);

useEffect(() => {
  currentUserId.current = signedInUserId;
  let ignoreResult = false;

  setCount(0);

  if (!signedInUserId) {
    setCountMessage('');
    return;
  }

  async function loadCount() {
    setCountMessage('Loading count...');

    try {
      const response = await fetch(`${apiBaseURL}/count/current`, {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Could not load count');
      }

      const data = await response.json();

      if (!ignoreResult) {
        setCount(data.count);
        setCountMessage('');
      }
    } catch {
      if (!ignoreResult) {
        setCountMessage('Could not load count');
      }
    }
  }

  loadCount();

  return () => {
    ignoreResult = true;
  };
}, [signedInUserId]);
  async function handleSignIn() {
    const result = await authClient.signIn.email({
      email: email,
      password: password,
    });

    if (result.error) {
      setAuthMessage('Sign-in failed');
    } else {
      setAuthMessage('Sign-in succeeded');
    }
  }

  function handleNameChange(changeInfo: ChangeEvent<HTMLInputElement>) {
    const currentText = changeInfo.target.value;
    setName(currentText);
  }

  async function handleSignUp() {
    const result = await authClient.signUp.email({
      name: name,
      email: email,
      password: password,
    });
    if (result.error) {
      setAuthMessage('Sign-up failed');
    } else {
      setAuthMessage('Sign-up succeeded');
    }
  }
  async function handleSignOut() {
    const result = await authClient.signOut();

    if (result.error) {
      setAuthMessage('Sign-out failed');
    } else {
      setAuthMessage('Sign-out succeeded');
    }
  }

  async function handleIncrement() {
    const requestedUserId = signedInUserId;
    if (!requestedUserId || incrementing) return;

    setIncrementing(true);
    setCountMessage('Saving count...');
    try {
      const response = await fetch(`${apiBaseURL}/count`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Could not increment count');
      const data = await response.json();
      if (currentUserId.current === requestedUserId) {
        setCount(data.count);
        setCountMessage('');
      }
    } catch {
      if (currentUserId.current === requestedUserId) {
        setCountMessage('Could not increment count');
      }
    } finally {
      setIncrementing(false);
    }
  }
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 6, textAlign: 'left' }}>
      <Typography component="h1" variant="h3" gutterBottom>Lil Buff Boy Count</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Sign in to see and update your saved count.</Typography>
      <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
        <Stack spacing={2}>
          <Typography component="h2" variant="h5">Account</Typography>
          <TextField label="Name" name="name" value={name} onChange={handleNameChange} autoComplete="name" helperText="Needed when signing up" />
          <TextField label="Email" name="email" type="email" value={email} onChange={(changeInfo) => setEmail(changeInfo.target.value)} autoComplete="email" />
          <TextField label="Password" name="password" type="password" value={password} onChange={(changeInfo) => setPassword(changeInfo.target.value)} autoComplete="current-password" />
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }} useFlexGap>
            <Button type="button" variant="contained" onClick={handleSignIn}>Sign in</Button>
            <Button type="button" variant="outlined" onClick={handleSignUp}>Sign up</Button>
            <Button type="button" onClick={handleSignOut} disabled={!signedInUserId}>Sign out</Button>
          </Stack>
          {authMessage && <Typography role="status">{authMessage}</Typography>}
          <Typography role="status" color="text.secondary">
            {sessionResult.isPending ? 'Checking session...' : sessionResult.error ? 'Could not check session' : sessionResult.data ? 'Signed in' : 'Signed out'}
          </Typography>
        </Stack>
      </Paper>
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
          <Typography component="h2" variant="h5">Your count</Typography>
          <Typography variant="h3">{signedInUserId ? count : '—'}</Typography>
          <Button type="button" variant="contained" onClick={handleIncrement} disabled={!signedInUserId || incrementing || countMessage === 'Loading count...'}>Add one</Button>
          {!signedInUserId && !sessionResult.isPending && <Typography color="text.secondary">Sign in to use your counter.</Typography>}
          {countMessage && <Alert severity={countMessage.startsWith('Could not') ? 'error' : 'info'} role="status">{countMessage}</Alert>}
        </Stack>
      </Paper>
    </Container>
  );
}

export default App;
