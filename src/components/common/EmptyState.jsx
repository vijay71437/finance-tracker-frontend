import { Box, Typography, Button } from '@mui/material';

export default function EmptyState({ icon, title, description, action, actionLabel }) {
  return (
    <Box sx={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', py: 8, px: 2, textAlign: 'center',
    }}>
      <Box sx={{ fontSize: 64, mb: 2, opacity: 0.5 }}>{icon || '📭'}</Box>
      <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>{title}</Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3, maxWidth: 320 }}>
        {description}
      </Typography>
      {action && (
        <Button variant="contained" onClick={action}>{actionLabel || 'Get Started'}</Button>
      )}
    </Box>
  );
}
