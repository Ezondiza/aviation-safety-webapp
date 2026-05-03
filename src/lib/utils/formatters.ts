/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Utility Formatters
 * =============================================================================
 * 
 * FILE PATH:    src/lib/utils/formatters.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Centralized formatting utilities for consistent data display across
 * the application. Handles dates, numbers, percentages, and aviation-
 * specific formatting conventions.
 * 
 * =============================================================================
 */

// ============================================================================
// DATE FORMATTERS
// ============================================================================

/**
 * Format ISO date string to human-readable format
 */
export function formatDate(dateString: string, format: 'short' | 'medium' | 'long' = 'medium'): string {
  const date = new Date(dateString);
  
  switch (format) {
    case 'short':
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit' 
      });
    
    case 'medium':
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    
    case 'long':
      return date.toLocaleDateString('en-US', { 
        weekday: 'long',
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
  }
}

/**
 * Format a year range for display
 */
export function formatYearRange(startYear: number, endYear: number): string {
  return `${startYear}–${endYear}`;
}

/**
 * Format a decade for display
 */
export function formatDecade(decade: number): string {
  return `${decade}s`;
}

/**
 * Get relative time description
 */
export function timeAgo(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const years = now.getFullYear() - date.getFullYear();
  
  if (years === 0) return 'This year';
  if (years === 1) return 'Last year';
  if (years < 5) return `${years} years ago`;
  if (years < 10) return `${Math.round(years / 5) * 5} years ago`;
  return `${Math.round(years / 10) * 10} years ago`;
}

// ============================================================================
// NUMBER FORMATTERS
// ============================================================================

/**
 * Format a number with commas
 */
export function formatNumber(num: number): string {
  return num.toLocaleString('en-US');
}

/**
 * Format a large number in compact notation (e.g., 2.5B)
 */
export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000_000) {
    return `${(num / 1_000_000_000).toFixed(1)}B`;
  }
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1)}M`;
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(1)}K`;
  }
  return num.toString();
}

/**
 * Format fatality count with appropriate styling
 */
export function formatFatalities(count: number): string {
  if (count === 0) return 'No fatalities';
  if (count === 1) return '1 fatality';
  return `${formatNumber(count)} fatalities`;
}

/**
 * Format a percentage
 */
export function formatPercentage(value: number, decimals: number = 1): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

/**
 * Format an ordinal number (1st, 2nd, 3rd, etc.)
 */
export function formatOrdinal(num: number): string {
  const suffixes = ['th', 'st', 'nd', 'rd'];
  const v = num % 100;
  return num + (suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0]);
}

// ============================================================================
// AVIATION-SPECIFIC FORMATTERS
// ============================================================================

/**
 * Format a flight number for display
 */
export function formatFlightNumber(operator: string, flightNumber: string): string {
  return `${operator} ${flightNumber}`;
}

/**
 * Format an aircraft description
 */
export function formatAircraft(type: string, registration: string): string {
  return `${type} (${registration})`;
}

/**
 * Format accident category for display
 */
export function formatAccidentCategory(category: string): string {
  const labels: Record<string, string> = {
    'CFIT': 'Controlled Flight Into Terrain',
    'midair': 'Mid-Air Collision',
    'mechanical': 'Mechanical Failure',
    'weather': 'Weather-Related',
    'human_error': 'Human Error',
    'fire': 'In-Flight Fire',
    'terrorism': 'Terrorism / Hijacking',
    'shootdown': 'Military Shootdown',
    'unknown': 'Undetermined',
  };
  
  return labels[category] || category;
}

/**
 * Format reform category for display
 */
export function formatReformCategory(category: string): string {
  const labels: Record<string, string> = {
    'technology': 'Technology',
    'procedure': 'Procedure',
    'training': 'Training',
    'regulation': 'Regulation',
  };
  
  return labels[category] || category;
}

// ============================================================================
// DURATION FORMATTERS
// ============================================================================

/**
 * Format minutes into human-readable duration
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

/**
 * Format seconds into stopwatch style
 */
export function formatStopwatch(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// ============================================================================
// TRUNCATION & TEXT
// ============================================================================

/**
 * Truncate text to a maximum length
 */
export function truncateText(text: string, maxLength: number = 100): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trimEnd() + '...';
}

/**
 * Capitalize the first letter of a string
 */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Convert camelCase or snake_case to Title Case
 */
export function toTitleCase(str: string): string {
  return str
    .replace(/[_-]/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .trim()
    .split(' ')
    .map(word => capitalize(word))
    .join(' ');
}

/**
 * Format a list into a readable string
 */
export function formatList(items: string[], conjunction: string = 'and'): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} ${conjunction} ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, ${conjunction} ${items[items.length - 1]}`;
}

// ============================================================================
// COLOR UTILITIES
// ============================================================================

/**
 * Get color for accident category
 */
export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    'CFIT': '#ef4444',
    'midair': '#f97316',
    'mechanical': '#eab308',
    'weather': '#06b6d4',
    'human_error': '#8b5cf6',
    'fire': '#ec4899',
    'terrorism': '#1f2937',
    'shootdown': '#dc2626',
    'unknown': '#6b7280',
  };
  
  return colors[category] || '#6b7280';
}

/**
 * Get color for fatality severity
 */
export function getFatalityColor(fatalities: number): string {
  if (fatalities === 0) return '#22c55e';
  if (fatalities < 50) return '#eab308';
  if (fatalities < 200) return '#f97316';
  return '#ef4444';
}

// ============================================================================
// MISC
// ============================================================================

/**
 * Format bytes to human-readable size
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

/**
 * Generate a random ID
 */
export function generateId(prefix: string = 'id'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Debounce a function call
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Throttle a function call
 */
export function throttle<T extends (...args: unknown[]) => unknown>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => { inThrottle = false; }, limit);
    }
  };
}