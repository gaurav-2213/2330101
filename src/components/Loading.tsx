'use client';

import { Box, CircularProgress, Typography } from '@mui/material';

interface LoadingProps {
  label?: string;
}

export default function Loading({ label = 'Loading notifications...' }: LoadingProps) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, p: 4 }}>
      <CircularProgress />
      <Typography>{label}</Typography>
    </Box>
  );
}
