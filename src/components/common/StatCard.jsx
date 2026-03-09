import { Box, Card, Typography, Skeleton } from '@mui/material';
import { alpha } from '@mui/material/styles';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

export default function StatCard({ title, value, subtitle, icon: Icon, color = '#00D4AA', loading, trend }) {
  return (
    <Card sx={{
      p: 3,
      position: 'relative',
      overflow: 'hidden',
      height: '100%',
      '&::before': {
        content: '""',
        position: 'absolute',
        top: 0, left: 0, right: 0,
        height: 3,
        background: color,
        borderRadius: '16px 16px 0 0',
      },
    }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="overline" sx={{ color: 'text.secondary', mb: 1, display: 'block' }}>
            {title}
          </Typography>
          {loading ? (
            <Skeleton width={120} height={40} sx={{ bgcolor: 'rgba(255,255,255,0.06)' }} />
          ) : (
            <Typography variant="h4" sx={{ color, fontWeight: 700, mb: 0.5 }}>
              {value}
            </Typography>
          )}
          {subtitle && (
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {subtitle}
            </Typography>
          )}
          {trend !== undefined && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
              {trend >= 0
                ? <TrendingUpIcon sx={{ fontSize: 14, color: '#00D4AA' }} />
                : <TrendingDownIcon sx={{ fontSize: 14, color: '#FF5C6C' }} />}
              <Typography variant="caption" sx={{ color: trend >= 0 ? '#00D4AA' : '#FF5C6C' }}>
                {Math.abs(trend).toFixed(1)}% vs last month
              </Typography>
            </Box>
          )}
        </Box>
        {Icon && (
          <Box sx={{
            p: 1.5,
            borderRadius: 3,
            background: alpha(color, 0.12),
            color,
            display: 'flex',
          }}>
            <Icon sx={{ fontSize: 24 }} />
          </Box>
        )}
      </Box>
    </Card>
  );
}
