'use client';

import { ChangeEvent } from 'react';
import {
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Select,
  SelectChangeEvent,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

interface FilterBarProps {
  notificationType: string;
  limit: number;
  searchText: string;
  onTypeChange: (value: string) => void;
  onLimitChange: (value: number) => void;
  onSearchChange: (value: string) => void;
}

const notificationTypes = ['All', 'Event', 'Result', 'Placement'];
const pageLimits = [10, 20, 30];

export default function FilterBar({ notificationType, limit, searchText, onTypeChange, onLimitChange, onSearchChange }: FilterBarProps) {
  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="h6" gutterBottom>
        Notification Filters
      </Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
        <FormControl sx={{ minWidth: 140 }}>
          <InputLabel id="type-label">Type</InputLabel>
          <Select labelId="type-label" value={notificationType} label="Type" onChange={(event: SelectChangeEvent<string>) => onTypeChange(event.target.value)}>
            {notificationTypes.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl sx={{ minWidth: 140 }}>
          <InputLabel id="limit-label">Page size</InputLabel>
          <Select labelId="limit-label" value={String(limit)} label="Page size" onChange={(event: SelectChangeEvent<string>) => onLimitChange(Number(event.target.value))}>
            {pageLimits.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <TextField
          size="small"
          label="Search message"
          value={searchText}
          onChange={(event: ChangeEvent<HTMLInputElement>) => onSearchChange(event.target.value)}
          sx={{ flex: 1, minWidth: 220 }}
        />
      </Stack>
    </Box>
  );
}
