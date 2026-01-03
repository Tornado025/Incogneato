import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { Alert, TouchableOpacity } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as SC from 'styled-components/native';
import Markdown from 'react-native-markdown-display';
import Header from '../../components/Header';
import { CardBase } from '../../components/styles/card';
import { Column, LargeGap, MediumGap, ScreenLayout } from '../../components/styles/layouts';
import { BaseText, Heading1Text, Heading2Text } from '../../components/styles/typography';
import { useAuthStore } from '../../store/auth';
import { useHealthStore } from '../../store/health';
import { usePrivacyStore } from '../../store/privacy';
import { getMealsByDateRange } from '../../db/meals';
import { getStreakSummary } from '../../db/streaks';
import { getBiomarkersByUser } from '../../db/biomarkers';
import { Meal, StreakSummary, Biomarker } from '../../db/types';
import { makeApiCall, isApiAllowed } from '../../utils/api';

const styled = (SC as any).default ?? (SC as any);
const { useTheme } = SC;

/**
 * Lightweight Analysis screen
 *
 * Notes:
 * - Replace the mock `dailyEntries` and `targets` with your app's context or store.
 * - Swap the simple bar visuals with `react-native-chart-kit` or `victory-native` when ready.
 * - Export flow is a stub: integrate `react-native-view-shot` + `expo-print` + `expo-sharing`.
 */

/* ---------------------- Styled components ---------------------- */

const ChartArea = styled.View`
  min-height: 160px;
  justify-content: center;
  align-items: stretch;
  width: 100%;
  padding-top: 16px;
  padding-bottom: 12px;
`;

const ChartRow = styled.View`
  flex-direction: row;
  align-items: center;
  width: 100%;
  position: relative; /* allow absolute positioned avg badge inside */
`;

const YAxisTitle = styled.View`
  width: 44px;
  align-items: center;
  justify-content: space-between;
  height: 140px;
  padding-top: 6px;
  padding-bottom: 6px;
`;

const XAxisTitle = styled.Text`
  text-align: center;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.text};
`;

// Weekly bar chart styles
const BarsScroll = styled.ScrollView.attrs({ horizontal: true, showsHorizontalScrollIndicator: false })`
  width: 100%;
`;

const BarsWrapper = styled.View`
  flex-direction: row;
  align-items: flex-end;
  padding: 8px 6px;
`;

const YearlyBarsContainer = styled.View`
  width: 100%;
  height: 132px; /* slightly reduced to keep rounded bars inside */
  justify-content: flex-end;
  overflow: hidden;
  padding-top: 6px;
`;

const BarItem = styled(TouchableOpacity)`
  width: 36px;
  margin-right: 12px;
  align-items: center;
`;

const BarFill = styled.View<{ height: number; color: string }>`
  width: 100%;
  height: ${(p) => p.height}px;
  max-height: 100%;
  background-color: ${(p) => p.color};
  border-radius: 12px;
`;

const BarLabel = styled.Text`
  margin-top: 6px;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.text};
`;

const AvgBadge = styled.View`
  position: absolute;
  top: 6px;
  right: 8px;
  background-color: ${({ theme }) => theme.colors.surface};
  padding: 6px 10px;
  border-radius: 999px;
`;

const AvgBadgeText = styled.Text`
  color: ${({ theme }) => theme.colors.text};
  font-size: 13px;
  font-weight: 600;
`; 

const SelectorRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center; /* centered under header / card */
  padding: 8px 0;
`;

const RangeButton = styled.TouchableOpacity<{ active?: boolean }>`
  padding: 8px 12px;
  border-radius: 999px;
  margin-right: 8px;
  background-color: ${({ active, theme }) => (active ? theme.colors.primary : theme.colors.surface)};
`;

const RangeButtonText = styled.Text<{ active?: boolean }>`
  color: ${({ active, theme }) =>
    active ? theme.colors.onPrimary : (theme.dark ? '#ffffff' : theme.colors.text)};
  font-weight: 600;
`;

const StreakCardBase = styled(CardBase)`
  padding: 12px;
`;

const StreakRow = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;

const StreakNumber = styled.Text`
  font-family: ${({ theme }) => theme.fonts.bold.fontFamily};
  font-size: 22px;
  color: ${({ theme }) => theme.colors.primary};
`;


const ExportButton = styled.TouchableOpacity.attrs(() => ({
  activeOpacity: 0.85,
}))<{ disabled?: boolean }>`
  padding: 8px 14px;
  border-radius: 8px;
  background-color: ${({ theme, disabled }) =>
    disabled ? theme.colors.disabled : (theme.colors.accent ?? theme.colors.primary)};
  opacity: ${({ disabled }) => (disabled ? 0.9 : 1)};
  align-self: flex-start;
  min-width: 140px;
  align-items: center;
  justify-content: center;
  border: ${({ disabled, theme }) => (disabled ? `1px solid ${theme.colors.disabledLight ?? '#ccc'}` : 'none')};
`;

// Replace existing ExportButtonText definition with:
const ExportButtonText = styled.Text<{ disabled?: boolean }>`
  color: ${({ theme, disabled }) =>
    disabled ? (theme.colors.disabledDark ?? theme.colors.disabledText ?? '#999') : (theme.colors.onAccent ?? theme.colors.onPrimary)};
  font-weight: 600;
`;

const PrivacyBanner = styled.View`
  padding: 8px 10px;
  border-radius: 8px;
  background-color: ${({ theme }) => theme.colors.surface};
`;

const SuggestionsCard = styled(CardBase)``;

const LoadingText = styled.Text`
  color: ${({ theme }) => theme.colors.text};
  font-style: italic;
`;

const SuggestionsText = styled.Text`
  color: ${({ theme }) => theme.colors.text};
  line-height: 22px;
`;

const MetricValue = styled.Text`
  font-family: ${({ theme }) => theme.fonts.bold.fontFamily};
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.primary};
`;

/* ---------------------- Types & helpers ---------------------- */

type Target = {
  calories: number;
  protein: number; // grams
  carbs: number; // grams
};

type DailyEntry = {
  date: string; // ISO date
  calories: number;
  protein: number;
  carbs: number;
};

/**
 * Calculate streaks: returns current & best streak and per-day boolean map.
 * Day counts only if all selected goals are satisfied.
 */

/**
 * Simple aggregator for last N days or months.
 * - weekly => last 7 days (daily points)
 * - monthly => last 30 days (daily)
 * - yearly => last 12 months (monthly sum)
 *
 * Returns aggregated sums for calories/protein/carbs and corresponding targets.
 */
function aggregateRange(entries: DailyEntry[], targets: Target, range: 'weekly' | 'monthly' | 'yearly') {
  const now = new Date();
  if (range === 'weekly' || range === 'monthly') {
    const days = range === 'weekly' ? 7 : 30;
    const buckets: { label: string; calories: number; protein: number; carbs: number; targetCalories: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const iso = d.toISOString().split('T')[0];
      const dayEntries = entries.filter((e) => e.date === iso);
      const sumCals = dayEntries.reduce((s, e) => s + e.calories, 0);
      const sumProtein = dayEntries.reduce((s, e) => s + e.protein, 0);
      const sumCarbs = dayEntries.reduce((s, e) => s + e.carbs, 0);
      buckets.push({
        label: `${d.getMonth() + 1}/${d.getDate()}`,
        calories: sumCals,
        protein: sumProtein,
        carbs: sumCarbs,
        targetCalories: targets.calories,
      });
    }
    return { labels: buckets.map((b) => b.label), buckets };
  } else {
    // yearly: each month point
    const buckets: { label: string; calories: number; protein: number; carbs: number; targetCalories: number }[] = [];
    for (let m = 11; m >= 0; m--) {
      const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
      const monthStart = new Date(d.getFullYear(), d.getMonth(), 1);
      const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0);
      const isoStart = monthStart.toISOString().split('T')[0];
      const isoEnd = monthEnd.toISOString().split('T')[0];
      const monthEntries = entries.filter((e) => e.date >= isoStart && e.date <= isoEnd);
      const sumCals = monthEntries.reduce((s, e) => s + e.calories, 0);
      const sumProtein = monthEntries.reduce((s, e) => s + e.protein, 0);
      const sumCarbs = monthEntries.reduce((s, e) => s + e.carbs, 0);
      buckets.push({
        label: `${d.getMonth() + 1}/${d.getFullYear()}`,
        calories: sumCals,
        protein: sumProtein,
        carbs: sumCarbs,
        targetCalories: targets.calories * monthEntries.length || targets.calories * 30,
      });
    }
    return { labels: buckets.map((b) => b.label), buckets };
  }
}

/* ---------------------- Main component ---------------------- */

export default function AnalysisScreen() {
  const { user } = useAuthStore();
  const { dailyGoals, loadDailyGoals } = useHealthStore();
  const { privacyMode, loadPrivacySettings } = usePrivacyStore();
  const [timeRange, setTimeRange] = useState<'weekly' | 'monthly' | 'yearly'>('weekly');
  const [meals, setMeals] = useState<Meal[]>([]);
  const [streakData, setStreakData] = useState<StreakSummary>({ current_streak: 0, best_streak: 0 });
  const [suggestions, setSuggestions] = useState<string | null>(null);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  const fetchSuggestions = useCallback(async () => {
    if (!user?.id || !isApiAllowed(privacyMode, 'suggestions')) {
      return;
    }

    try {
      setLoadingSuggestions(true);

      // Get last 7 days of meals
      const now = new Date();
      const sevenDaysAgo = new Date(now);
      sevenDaysAgo.setDate(now.getDate() - 7);
      const startDateStr = sevenDaysAgo.toISOString().split('T')[0];
      const endDateStr = now.toISOString().split('T')[0];
      const recentMeals = await getMealsByDateRange(user.id, startDateStr, endDateStr);

      // Get 2 most recent biomarkers per type
      const allBiomarkers = await getBiomarkersByUser(user.id);
      const biomarkersByType = allBiomarkers.reduce((acc, bio) => {
        if (!acc[bio.type]) acc[bio.type] = [];
        acc[bio.type].push(bio);
        return acc;
      }, {} as Record<string, Biomarker[]>);

      const recentBiomarkers: Biomarker[] = [];
      Object.values(biomarkersByType).forEach(bioList => {
        const sorted = bioList.sort((a, b) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        recentBiomarkers.push(...sorted.slice(0, 2));
      });

      // Prepare request payload
      const requestPayload = {
        meals: recentMeals.map(m => ({
          name: m.name,
          calories: m.calories,
          protein: m.protein,
          carbs: m.carbs,
          date: m.date,
        })),
        biomarkers: recentBiomarkers.map(b => ({
          type: b.type,
          value: b.value,
          unit: b.unit,
          date: b.date,
        })),
      };

      // Call suggestions API
      const response = await makeApiCall<{ suggestions: string }>(
        {
          userId: user.id,
          privacyMode,
          endpoint: 'https://dtl-api.d.p.ranjithrd.in/api/v1/suggestions',
          requestData: requestPayload,
          apiType: 'suggestions',
        },
        async () => {
          const apiResponse = await fetch('https://dtl-api.d.p.ranjithrd.in/api/v1/suggestions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestPayload),
          });

          if (!apiResponse.ok) {
            const error = await apiResponse.json();
            throw new Error(error.detail || 'Server error');
          }

          return await apiResponse.json();
        }
      );

      if (response?.suggestions) {
        setSuggestions(response.suggestions);
      }
    } catch (error) {
      console.error('Failed to fetch suggestions:', error);
      setSuggestions(null);
    } finally {
      setLoadingSuggestions(false);
    }
  }, [user?.id, privacyMode]);

  const loadMealsForAnalysis = useCallback(async () => {
    if (!user?.id) return;
    
    try {
      const now = new Date();
      const daysBack = timeRange === 'weekly' ? 7 : timeRange === 'monthly' ? 30 : 365;
      const startDate = new Date(now);
      startDate.setDate(now.getDate() - daysBack);
      
      const startDateStr = startDate.toISOString().split('T')[0];
      const endDateStr = now.toISOString().split('T')[0];
      
      const mealsData = await getMealsByDateRange(user.id, startDateStr, endDateStr);
      setMeals(mealsData);
    } catch (error) {
      console.error('Failed to load meals for analysis:', error);
    }
  }, [user?.id, timeRange]);

  // Load user data on mount
  useEffect(() => {
    if (user?.id) {
      loadDailyGoals(user.id);
      loadPrivacySettings(user.id);
      loadMealsForAnalysis();
      
      // Load streak data
      getStreakSummary(user.id).then(setStreakData).catch(err => {
        console.error('Failed to load streak data:', err);
      });

      // Fetch AI suggestions
      fetchSuggestions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, timeRange, loadDailyGoals, loadPrivacySettings, loadMealsForAnalysis]);

  // Convert database meals to daily entries
  const dailyEntries = useMemo(() => {
    const entriesMap: Record<string, DailyEntry> = {};
    
    meals.forEach(meal => {
      if (!entriesMap[meal.meal_date]) {
        entriesMap[meal.meal_date] = {
          date: meal.meal_date,
          calories: 0,
          protein: 0,
          carbs: 0,
        };
      }
      entriesMap[meal.meal_date].calories += meal.calories;
      entriesMap[meal.meal_date].protein += meal.protein;
      entriesMap[meal.meal_date].carbs += meal.carbs;
    });
    
    return Object.values(entriesMap);
  }, [meals]);

  // Get targets from daily goals
  const targets = useMemo(() => {
    const goalsMap: Record<string, number> = {};
    dailyGoals.forEach(goal => {
      goalsMap[goal.goal_type] = goal.target_value;
    });
    
    return {
      calories: goalsMap.calories || 2200,
      protein: goalsMap.protein || 75,
      carbs: goalsMap.carbs || 300,
    };
  }, [dailyGoals]);

  // Remove the old calculateStreaks call and use database streaks
  // const streaks = useMemo(() => calculateStreaks(dailyEntries, targets), [dailyEntries, targets]);

  const aggregated = useMemo(() => aggregateRange(dailyEntries, targets, timeRange), [dailyEntries, targets, timeRange]);

  const summaryStats = useMemo(() => {
    // Simple summary for the selected range (averages)
    const count = aggregated.buckets.length;
    const totals = aggregated.buckets.reduce(
      (s, b) => ({
        calories: s.calories + b.calories,
        protein: s.protein + b.protein,
        carbs: s.carbs + b.carbs,
      }),
      { calories: 0, protein: 0, carbs: 0 },
    );
    return {
      averageCalories: Math.round(totals.calories / Math.max(1, count)),
      averageProtein: Math.round(totals.protein / Math.max(1, count)),
      averageCarbs: Math.round(totals.carbs / Math.max(1, count)),
    };
  }, [aggregated]);

  function onPressExport() {
    // Export should respect privacy mode
    if (privacyMode === 'green') {
      // Local-only export allowed; disallow any network/AI usage
      Alert.alert('Export (Local)', 'Creating a local PDF export. No data will be sent to servers.');
    } else if (privacyMode === 'yellow') {
      Alert.alert('Export (Limited)', 'Export will include local analysis only; suggestions are disabled.');
    } else {
      Alert.alert('Export', 'Exporting with full analysis including optional suggestions.');
    }

    // Generate and share PDF
    generatePDFAndShare();
  }

  async function generatePDFAndShare() {
    try {
      // Build HTML content for PDF
      const html = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Nutrition Analysis Report</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              margin: 20px;
              color: #333;
            }
            h1 {
              color: #2196F3;
              border-bottom: 2px solid #2196F3;
              padding-bottom: 10px;
            }
            h2 {
              color: #555;
              margin-top: 20px;
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
            }
            .section {
              margin-bottom: 20px;
              padding: 15px;
              border: 1px solid #ddd;
              border-radius: 8px;
            }
            .metric {
              display: flex;
              justify-content: space-between;
              padding: 8px 0;
              border-bottom: 1px solid #eee;
            }
            .metric:last-child {
              border-bottom: none;
            }
            .metric-label {
              font-weight: bold;
            }
            .metric-value {
              color: #2196F3;
            }
            .streak {
              font-size: 24px;
              color: #FF9800;
              text-align: center;
              margin: 10px 0;
            }
            .data-table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 10px;
            }
            .data-table th,
            .data-table td {
              border: 1px solid #ddd;
              padding: 8px;
              text-align: left;
            }
            .data-table th {
              background-color: #2196F3;
              color: white;
            }
            .footer {
              margin-top: 30px;
              text-align: center;
              font-size: 12px;
              color: #999;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🍎 IncognEatO Nutrition Report</h1>
            <p>Generated on ${new Date().toLocaleDateString()}</p>
            <p><strong>Time Range:</strong> ${timeRange.charAt(0).toUpperCase() + timeRange.slice(1)}</p>
            <p><strong>Privacy Mode:</strong> ${privacyMode.toUpperCase()}</p>
          </div>

          <div class="section">
            <h2>📊 Streaks</h2>
            <div class="streak">🔥 Current Streak: ${streakData.current_streak} days</div>
            <div class="metric">
              <span class="metric-label">Best Streak:</span>
              <span class="metric-value">${streakData.best_streak} days</span>
            </div>
          </div>

          <div class="section">
            <h2>📈 Summary Statistics (${timeRange})</h2>
            <div class="metric">
              <span class="metric-label">Average Calories:</span>
              <span class="metric-value">${summaryStats.averageCalories} kcal</span>
            </div>
            <div class="metric">
              <span class="metric-label">Average Protein:</span>
              <span class="metric-value">${summaryStats.averageProtein} g</span>
            </div>
            <div class="metric">
              <span class="metric-label">Average Carbs:</span>
              <span class="metric-value">${summaryStats.averageCarbs} g</span>
            </div>
          </div>

          <div class="section">
            <h2>🎯 Your Goals</h2>
            <div class="metric">
              <span class="metric-label">Calorie Target:</span>
              <span class="metric-value">${targets.calories} kcal</span>
            </div>
            <div class="metric">
              <span class="metric-label">Protein Target:</span>
              <span class="metric-value">${targets.protein} g</span>
            </div>
            <div class="metric">
              <span class="metric-label">Carbs Target:</span>
              <span class="metric-value">${targets.carbs} g</span>
            </div>
          </div>

          <div class="section">
            <h2>📅 Daily Breakdown</h2>
            <table class="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Calories</th>
                  <th>Protein (g)</th>
                  <th>Carbs (g)</th>
                </tr>
              </thead>
              <tbody>
                ${aggregated.buckets.map((bucket, index) => `
                  <tr>
                    <td>${labels[index]}</td>
                    <td>${Math.round(bucket.calories)}</td>
                    <td>${Math.round(bucket.protein)}</td>
                    <td>${Math.round(bucket.carbs)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="footer">
            <p>🔒 ${privacyMode === 'green' 
              ? 'Green Mode: All data processed locally' 
              : privacyMode === 'yellow' 
              ? 'Yellow Mode: Limited analysis' 
              : 'Red Mode: Full analysis enabled'
            }</p>
            <p>Generated by IncognEatO • Your privacy-first nutrition tracker</p>
          </div>
        </body>
        </html>
      `;

      // Generate PDF
      const { uri } = await Print.printToFileAsync({ html });
      
      // Check if sharing is available
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert('Error', 'Sharing is not available on this device');
        return;
      }

      // Share the PDF
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Share Your Nutrition Report',
        UTI: 'com.adobe.pdf',
      });
    } catch (error) {
      console.error('Failed to generate PDF:', error);
      Alert.alert('Error', 'Failed to generate PDF. Please try again.');
    }
  }

  // Calculate an inner chart width that accounts for ScreenLayout horizontal padding (24 * 2)
  // and Card padding (16 * 2) so the chart doesn't overflow and clip axis labels.


  const labels = aggregated.labels;
  // Abbreviate / thin out x labels depending on range so they are readable
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const displayLabels = labels.map((l, i) => {
    if (timeRange === 'yearly') {
      const m = Number(l.split('/')[0]);
      return months[m - 1] ?? l;
    }
    if (timeRange === 'monthly') {
      return labels.length > 15 ? (i % 3 === 0 ? l : '') : l;
    }
    return l.replace(/^\d+\//, (s) => s);
  });

  const caloriesActual = aggregated.buckets.map((b) => b.calories);

  const maxCalories = React.useMemo(() => {
    if (timeRange === 'yearly') {
      const avgs = aggregated.buckets.map((b) => {
        const parts = b.label.split('/');
        const month = Number(parts[0]) - 1;
        const year = Number(parts[1]);
        const days = new Date(year, month + 1, 0).getDate();
        return Math.round(b.calories / Math.max(1, days));
      });
      return Math.max(...avgs, targets.calories);
    }
    return Math.max(...aggregated.buckets.map((b) => b.calories), targets.calories);
  }, [aggregated, targets, timeRange]);

  const maxProtein = React.useMemo(() => {
    if (timeRange === 'yearly') {
      const avgs = aggregated.buckets.map((b) => {
        const parts = b.label.split('/');
        const month = Number(parts[0]) - 1;
        const year = Number(parts[1]);
        const days = new Date(year, month + 1, 0).getDate();
        return Math.round(b.protein / Math.max(1, days));
      });
      return Math.max(...avgs, targets.protein);
    }
    return Math.max(...aggregated.buckets.map((b) => b.protein), targets.protein);
  }, [aggregated, targets, timeRange]);

  const maxCarbs = React.useMemo(() => {
    if (timeRange === 'yearly') {
      const avgs = aggregated.buckets.map((b) => {
        const parts = b.label.split('/');
        const month = Number(parts[0]) - 1;
        const year = Number(parts[1]);
        const days = new Date(year, month + 1, 0).getDate();
        return Math.round(b.carbs / Math.max(1, days));
      });
      return Math.max(...avgs, targets.carbs);
    }
    return Math.max(...aggregated.buckets.map((b) => b.carbs), targets.carbs);
  }, [aggregated, targets, timeRange]);

  // Interactive selection state for charts
  const [selectedPoint, setSelectedPoint] = useState<
    | { metric: 'calories' | 'protein' | 'carbs'; label: string; value: number; sticky?: boolean }
    | null
  >(null);

  const theme = useTheme() as any;

  // Y label formatter: receives a string, convert to number and abbreviate thousands (e.g., 2200 -> 2.2k)
  const formatYLabel = (yValue: string) => {
    const y = Number(yValue) || 0;
    return Math.abs(y) >= 1000 ? `${(y / 1000).toFixed(1)}k` : `${y}`;
  }; 


  return (
    <>
      <Header title="Analysis" />
      <ScreenLayout>
        <Column>
          <Heading1Text>Nutrition Analysis</Heading1Text>
          <BaseText>Track nutrition metrics vs. your goals — private and local when enabled.</BaseText>

          <LargeGap />

          <StreakCardBase>
            <Heading2Text>Streaks</Heading2Text>
            <MediumGap />
            <StreakRow>
              <BaseText>Current streak</BaseText>
              <StreakNumber
                accessible
                accessibilityLabel={`Current streak ${streakData.current_streak} days`}
              >
                🔥 {streakData.current_streak} d
              </StreakNumber>
            </StreakRow>
            <MediumGap />
            <StreakRow>
              <BaseText>Best streak</BaseText>
              <MetricValue>{streakData.best_streak} d</MetricValue>
            </StreakRow>
          </StreakCardBase>

          <MediumGap />

          <CardBase>
            <Heading2Text>Time Range</Heading2Text>
            <MediumGap />
            <SelectorRow>
              {(['weekly', 'monthly', 'yearly'] as const).map((r) => (
                <RangeButton key={r} active={r === timeRange} onPress={() => setTimeRange(r)}>
                  <RangeButtonText active={r === timeRange}>{r[0].toUpperCase() + r.slice(1)}</RangeButtonText>
                </RangeButton>
              ))}
            </SelectorRow>

            <ChartArea>
              <Heading2Text>{timeRange[0].toUpperCase() + timeRange.slice(1)} overview</Heading2Text>
              <MediumGap />

              {/* Lightweight metric visuals - swap out for real charts */}
              {aggregated.buckets.length === 0 ? (
                <BaseText>No data for this range</BaseText>
              ) : (
                <>
                  <Heading2Text style={{ marginBottom: 6 }}>Calories (kcal)</Heading2Text>
                  <ChartRow>
                    <YAxisTitle>
                      <BaseText style={{ fontSize: 12 }}>{formatYLabel(String(maxCalories))}</BaseText>
                      <BaseText style={{ transform: [{ rotate: '-90deg' }], fontWeight: '700' }}>kcal</BaseText>
                      <BaseText style={{ fontSize: 12 }}>0</BaseText>
                    </YAxisTitle>
                    {timeRange === 'weekly' ? (
                      <>
                        <BarsScroll contentContainerStyle={{ paddingLeft: 8, paddingRight: 16 }}>
                          <BarsWrapper>
                            {aggregated.buckets.map((b, i) => {
                              const val = b.calories;
                              const maxVal = Math.max(...aggregated.buckets.map((x) => x.calories), targets.calories);
                              const height = Math.max(8, Math.round((val / (maxVal || 1)) * 120));
                              const label = displayLabels[i];
                              return (
                                <BarItem key={label + i} onLongPress={() => setSelectedPoint({ metric: 'calories', label, value: val, sticky: true })} onPressOut={() => { if (selectedPoint?.sticky) setSelectedPoint(null); }}>
                                  <BarFill height={height} color={theme.colors.primary} />
                                  <BarLabel>{label.replace(/^\d+\//, '')}</BarLabel>
                                </BarItem>
                              );
                            })}
                          </BarsWrapper>
                        </BarsScroll>
                        <AvgBadge>
                          <AvgBadgeText>{Math.round(caloriesActual.reduce((s, v) => s + v, 0) / Math.max(1, caloriesActual.length))} kcal</AvgBadgeText>
                        </AvgBadge>
                        {selectedPoint?.metric === 'calories' ? (
                          <BaseText style={{ textAlign: 'center', marginTop: 8 }}>
                            {selectedPoint.label}: {formatYLabel(String(selectedPoint.value))} kcal
                          </BaseText>
                        ) : null}
                      </>
                    ) : timeRange === 'yearly' ? (
                      // Yearly view: show monthly rounded bars with monthly averages (daily average per month)
                      <>
                        <YearlyBarsContainer>
                          <BarsScroll contentContainerStyle={{ paddingLeft: 8, paddingRight: 56 }}>
                            <BarsWrapper>
                              {aggregated.buckets.map((b, i) => {
                                // label format is M/YYYY
                                const parts = b.label.split('/');
                                const month = Number(parts[0]) - 1;
                                const year = Number(parts[1]);
                                const daysInMonth = new Date(year, month + 1, 0).getDate();
                                const monthlyAvg = Math.round(b.calories / Math.max(1, daysInMonth));
                                const maxAvg = Math.max(...aggregated.buckets.map((bb, idx) => {
                                  const p = bb.label.split('/');
                                  const m = Number(p[0]) - 1;
                                  const y = Number(p[1]);
                                  const d = new Date(y, m + 1, 0).getDate();
                                  return Math.round(bb.calories / Math.max(1, d));
                                }), targets.calories);
                                const height = Math.max(8, Math.round((monthlyAvg / (maxAvg || 1)) * 140));
                                const label = displayLabels[i];
                                return (
                                  <BarItem key={label + i} onLongPress={() => setSelectedPoint({ metric: 'calories', label, value: monthlyAvg, sticky: true })} onPressOut={() => { if (selectedPoint?.sticky) setSelectedPoint(null); }} style={{ width: 44, marginRight: 12 }}>
                                    <BarFill height={height} color={theme.colors.primary} />
                                    <BarLabel>{label}</BarLabel>
                                  </BarItem>
                                );
                              })}
                            </BarsWrapper>
                          </BarsScroll>
                        </YearlyBarsContainer>
                        <AvgBadge>
                          <AvgBadgeText>{Math.round(aggregated.buckets.reduce((s, b) => s + Math.round(b.calories / Math.max(1, new Date(Number(b.label.split('/')[1]), Number(b.label.split('/')[0]) - 1 + 1, 0).getDate())), 0) / Math.max(1, aggregated.buckets.length))} kcal</AvgBadgeText>
                        </AvgBadge>
                        {selectedPoint?.metric === 'calories' ? (
                          <BaseText style={{ textAlign: 'center', marginTop: 8 }}>
                            {selectedPoint.label}: {formatYLabel(String(selectedPoint.value))} kcal (monthly avg)
                          </BaseText>
                        ) : null}
                      </>
                    ) : (
                      // Monthly view: show daily rounded bars in a horizontal scroll
                      <>
                        <BarsScroll contentContainerStyle={{ paddingLeft: 8, paddingRight: 16 }}>
                          <BarsWrapper>
                            {aggregated.buckets.map((b, i) => {
                              const val = b.calories;
                              const maxVal = Math.max(...aggregated.buckets.map((x) => x.calories), targets.calories);
                              const height = Math.max(6, Math.round((val / (maxVal || 1)) * 120));
                              const label = displayLabels[i];
                              return (
                                <BarItem key={label + i} onLongPress={() => setSelectedPoint({ metric: 'calories', label, value: val, sticky: true })} onPressOut={() => { if (selectedPoint?.sticky) setSelectedPoint(null); }} style={{ width: 28, marginRight: 8 }}>
                                  <BarFill height={height} color={theme.colors.primary} />
                                  <BarLabel>{label.replace(/^\d+\//, '')}</BarLabel>
                                </BarItem>
                              );
                            })}
                          </BarsWrapper>
                        </BarsScroll>
                        <AvgBadge>
                          <AvgBadgeText>{Math.round(caloriesActual.reduce((s, v) => s + v, 0) / Math.max(1, caloriesActual.length))} kcal</AvgBadgeText>
                        </AvgBadge>
                        {selectedPoint?.metric === 'calories' ? (
                          <BaseText style={{ textAlign: 'center', marginTop: 8 }}>
                            {selectedPoint.label}: {formatYLabel(String(selectedPoint.value))} kcal
                          </BaseText>
                        ) : null}
                      </>
                    )} 
                  </ChartRow>
                  <XAxisTitle>Date</XAxisTitle> 

                  {/* Protein chart */}
                  <Heading2Text style={{ marginBottom: 6 }}>Protein (g)</Heading2Text>
                  <ChartRow>
                    <YAxisTitle>
                      <BaseText style={{ fontSize: 12 }}>{formatYLabel(String(maxProtein))}</BaseText>
                      <BaseText style={{ transform: [{ rotate: '-90deg' }], fontWeight: '700' }}>g</BaseText>
                      <BaseText style={{ fontSize: 12 }}>0</BaseText>
                    </YAxisTitle>
                    {timeRange === 'weekly' ? (
                      <>
                        <BarsScroll contentContainerStyle={{ paddingLeft: 8, paddingRight: 16 }}>
                          <BarsWrapper>
                            {aggregated.buckets.map((b, i) => {
                              const val = b.protein;
                              const maxVal = Math.max(...aggregated.buckets.map((x) => x.protein), targets.protein);
                              const height = Math.max(8, Math.round((val / (maxVal || 1)) * 120));
                              const label = displayLabels[i];
                              return (
                                <BarItem key={label + i} onLongPress={() => setSelectedPoint({ metric: 'protein', label, value: val, sticky: true })} onPressOut={() => { if (selectedPoint?.sticky) setSelectedPoint(null); }}>
                                  <BarFill height={height} color={'rgba(76,175,80,1)'} />
                                  <BarLabel>{label.replace(/^\d+\//, '')}</BarLabel>
                                </BarItem>
                              );
                            })}
                          </BarsWrapper>
                        </BarsScroll>
                        <AvgBadge>
                          <AvgBadgeText>{Math.round(aggregated.buckets.reduce((s, b) => s + b.protein, 0) / Math.max(1, aggregated.buckets.length))} g</AvgBadgeText>
                        </AvgBadge>
                        {selectedPoint?.metric === 'protein' ? (
                          <BaseText style={{ textAlign: 'center', marginTop: 8 }}>
                            {selectedPoint.label}: {formatYLabel(String(selectedPoint.value))} g
                          </BaseText>
                        ) : null}
                      </>
                    ) : timeRange === 'yearly' ? (
                      <>
                        <YearlyBarsContainer>
                          <BarsScroll contentContainerStyle={{ paddingLeft: 8, paddingRight: 56 }}>
                            <BarsWrapper>
                              {aggregated.buckets.map((b, i) => {
                                const parts = b.label.split('/');
                                const month = Number(parts[0]) - 1;
                                const year = Number(parts[1]);
                                const daysInMonth = new Date(year, month + 1, 0).getDate();
                                const monthlyAvg = Math.round(b.protein / Math.max(1, daysInMonth));
                                const maxAvg = Math.max(...aggregated.buckets.map((bb) => {
                                  const p = bb.label.split('/');
                                  const m = Number(p[0]) - 1;
                                  const y = Number(p[1]);
                                  const d = new Date(y, m + 1, 0).getDate();
                                  return Math.round(bb.protein / Math.max(1, d));
                                }), targets.protein);
                                const height = Math.max(8, Math.round((monthlyAvg / (maxAvg || 1)) * 140));
                                const label = displayLabels[i];
                                return (
                                  <BarItem key={label + i} onLongPress={() => setSelectedPoint({ metric: 'protein', label, value: monthlyAvg, sticky: true })} onPressOut={() => { if (selectedPoint?.sticky) setSelectedPoint(null); }} style={{ width: 44, marginRight: 12 }}>
                                    <BarFill height={height} color={'rgba(76,175,80,1)'} />
                                    <BarLabel>{label}</BarLabel>
                                  </BarItem>
                                );
                              })}
                            </BarsWrapper>
                          </BarsScroll>
                        </YearlyBarsContainer>
                        <AvgBadge>
                          <AvgBadgeText>{Math.round(aggregated.buckets.reduce((s, b) => s + Math.round(b.protein / Math.max(1, new Date(Number(b.label.split('/')[1]), Number(b.label.split('/')[0]) - 1 + 1, 0).getDate())), 0) / Math.max(1, aggregated.buckets.length))} g</AvgBadgeText>
                        </AvgBadge>
                        {selectedPoint?.metric === 'protein' ? (
                          <BaseText style={{ textAlign: 'center', marginTop: 8 }}>
                            {selectedPoint.label}: {formatYLabel(String(selectedPoint.value))} g (monthly avg)
                          </BaseText>
                        ) : null}
                      </>
                    ) : (
                      // Monthly view: show daily rounded bars
                      <>
                        <BarsScroll contentContainerStyle={{ paddingLeft: 8, paddingRight: 16 }}>
                          <BarsWrapper>
                            {aggregated.buckets.map((b, i) => {
                              const val = b.protein;
                              const maxVal = Math.max(...aggregated.buckets.map((x) => x.protein), targets.protein);
                              const height = Math.max(6, Math.round((val / (maxVal || 1)) * 120));
                              const label = displayLabels[i];
                              return (
                                <BarItem key={label + i} onLongPress={() => setSelectedPoint({ metric: 'protein', label, value: val, sticky: true })} onPressOut={() => { if (selectedPoint?.sticky) setSelectedPoint(null); }} style={{ width: 28, marginRight: 8 }}>
                                  <BarFill height={height} color={'rgba(76,175,80,1)'} />
                                  <BarLabel>{label.replace(/^\d+\//, '')}</BarLabel>
                                </BarItem>
                              );
                            })}
                          </BarsWrapper>
                        </BarsScroll>
                        <AvgBadge>
                          <AvgBadgeText>{Math.round(aggregated.buckets.reduce((s, b) => s + b.protein, 0) / Math.max(1, aggregated.buckets.length))} g</AvgBadgeText>
                        </AvgBadge>
                        {selectedPoint?.metric === 'protein' ? (
                          <BaseText style={{ textAlign: 'center', marginTop: 8 }}>
                            {selectedPoint.label}: {formatYLabel(String(selectedPoint.value))} g
                          </BaseText>
                        ) : null}
                      </>
                    )} 
                  </ChartRow>
                  <XAxisTitle>Date</XAxisTitle> 

                  {/* Carbs chart */}
                  <Heading2Text style={{ marginBottom: 6 }}>Carbs (g)</Heading2Text>
                  <ChartRow>
                    <YAxisTitle>
                      <BaseText style={{ fontSize: 12 }}>{formatYLabel(String(maxCarbs))}</BaseText>
                      <BaseText style={{ transform: [{ rotate: '-90deg' }], fontWeight: '700' }}>g</BaseText>
                      <BaseText style={{ fontSize: 12 }}>0</BaseText>
                    </YAxisTitle>
                    {timeRange === 'weekly' ? (
                      <>
                        <BarsScroll contentContainerStyle={{ paddingLeft: 8, paddingRight: 16 }}>
                          <BarsWrapper>
                            {aggregated.buckets.map((b, i) => {
                              const val = b.carbs;
                              const maxVal = Math.max(...aggregated.buckets.map((x) => x.carbs), targets.carbs);
                              const height = Math.max(8, Math.round((val / (maxVal || 1)) * 120));
                              const label = displayLabels[i];
                              return (
                                <BarItem key={label + i} onLongPress={() => setSelectedPoint({ metric: 'carbs', label, value: val, sticky: true })} onPressOut={() => { if (selectedPoint?.sticky) setSelectedPoint(null); }}>
                                  <BarFill height={height} color={'rgba(255,152,0,1)'} />
                                  <BarLabel>{label.replace(/^\d+\//, '')}</BarLabel>
                                </BarItem>
                              );
                            })}
                          </BarsWrapper>
                        </BarsScroll>
                        <AvgBadge>
                          <AvgBadgeText>{Math.round(aggregated.buckets.reduce((s, b) => s + b.carbs, 0) / Math.max(1, aggregated.buckets.length))} g</AvgBadgeText>
                        </AvgBadge>
                        {selectedPoint?.metric === 'carbs' ? (
                          <BaseText style={{ textAlign: 'center', marginTop: 8 }}>
                            {selectedPoint.label}: {formatYLabel(String(selectedPoint.value))} g
                          </BaseText>
                        ) : null}
                      </>
                    ) : timeRange === 'yearly' ? (
                      <>
                        <BarsScroll contentContainerStyle={{ paddingLeft: 8, paddingRight: 16 }}>
                          <BarsWrapper>
                            {aggregated.buckets.map((b, i) => {
                              const parts = b.label.split('/');
                              const month = Number(parts[0]) - 1;
                              const year = Number(parts[1]);
                              const daysInMonth = new Date(year, month + 1, 0).getDate();
                              const monthlyAvg = Math.round(b.carbs / Math.max(1, daysInMonth));
                              const maxAvg = Math.max(...aggregated.buckets.map((bb) => {
                                const p = bb.label.split('/');
                                const m = Number(p[0]) - 1;
                                const y = Number(p[1]);
                                const d = new Date(y, m + 1, 0).getDate();
                                return Math.round(bb.carbs / Math.max(1, d));
                              }), targets.carbs);
                              const height = Math.max(8, Math.round((monthlyAvg / (maxAvg || 1)) * 140));
                              const label = displayLabels[i];
                              return (
                                <BarItem key={label + i} onLongPress={() => setSelectedPoint({ metric: 'carbs', label, value: monthlyAvg, sticky: true })} onPressOut={() => { if (selectedPoint?.sticky) setSelectedPoint(null); }} style={{ width: 48, marginRight: 8 }}>
                                  <BarFill height={height} color={'rgba(255,152,0,1)'} />
                                  <BarLabel>{label}</BarLabel>
                                </BarItem>
                              );
                            })}
                          </BarsWrapper>
                        </BarsScroll>
                        <AvgBadge>
                          <AvgBadgeText>{Math.round(aggregated.buckets.reduce((s, b) => s + Math.round(b.carbs / Math.max(1, new Date(Number(b.label.split('/')[1]), Number(b.label.split('/')[0]) - 1 + 1, 0).getDate())), 0) / Math.max(1, aggregated.buckets.length))} g</AvgBadgeText>
                        </AvgBadge>
                        {selectedPoint?.metric === 'carbs' ? (
                          <BaseText style={{ textAlign: 'center', marginTop: 8 }}>
                            {selectedPoint.label}: {formatYLabel(String(selectedPoint.value))} g (monthly avg)
                          </BaseText>
                        ) : null}
                      </>
                    ) : (
                      // Monthly view: show daily rounded bars
                      <>
                        <BarsScroll contentContainerStyle={{ paddingLeft: 8, paddingRight: 16 }}>
                          <BarsWrapper>
                            {aggregated.buckets.map((b, i) => {
                              const val = b.carbs;
                              const maxVal = Math.max(...aggregated.buckets.map((x) => x.carbs), targets.carbs);
                              const height = Math.max(6, Math.round((val / (maxVal || 1)) * 120));
                              const label = displayLabels[i];
                              return (
                                <BarItem key={label + i} onLongPress={() => setSelectedPoint({ metric: 'carbs', label, value: val, sticky: true })} onPressOut={() => { if (selectedPoint?.sticky) setSelectedPoint(null); }} style={{ width: 28, marginRight: 8 }}>
                                  <BarFill height={height} color={'rgba(255,152,0,1)'} />
                                  <BarLabel>{label.replace(/^\d+\//, '')}</BarLabel>
                                </BarItem>
                              );
                            })}
                          </BarsWrapper>
                        </BarsScroll>
                        <AvgBadge>
                          <AvgBadgeText>{Math.round(aggregated.buckets.reduce((s, b) => s + b.carbs, 0) / Math.max(1, aggregated.buckets.length))} g</AvgBadgeText>
                        </AvgBadge>
                        {selectedPoint?.metric === 'carbs' ? (
                          <BaseText style={{ textAlign: 'center', marginTop: 8 }}>
                            {selectedPoint.label}: {formatYLabel(String(selectedPoint.value))} g
                          </BaseText>
                        ) : null}
                      </>
                    )}
                  </ChartRow>
                  <XAxisTitle>Date</XAxisTitle> 
                </>
              )}

              <MediumGap />

            </ChartArea>
          </CardBase>
          <MediumGap />

          <CardBase>
            <Heading2Text>Export Data</Heading2Text>
            <MediumGap />

            <BaseText style={{ marginBottom: 8 }}>
              Export a PDF snapshot of the selected range. {privacyMode === 'green' ? 'No data will leave this device (Green mode).' : privacyMode === 'yellow' ? 'Limited export: suggestions disabled.' : 'Full export with optional suggestions enabled.'}
            </BaseText>

            <ExportButton
              onPress={onPressExport}
              disabled={aggregated.buckets.length === 0}
              accessibilityLabel="Export analysis as PDF"
              style={{ marginTop: 4 }}
            >
              <ExportButtonText disabled={aggregated.buckets.length === 0}>
                {aggregated.buckets.length === 0 ? 'No data to export' : 'Export as PDF'}
              </ExportButtonText>
            </ExportButton>
          </CardBase>
          <MediumGap />

          {/* AI Suggestions Card */}
          {isApiAllowed(privacyMode, 'suggestions') && (
            <>
              <SuggestionsCard>
                <Heading2Text>AI Suggestions</Heading2Text>
                <MediumGap />
                {loadingSuggestions ? (
                  <LoadingText>Loading personalized suggestions...</LoadingText>
                ) : suggestions ? (
                  <Markdown
                    style={{
                      body: { color: theme.colors.text, fontFamily: theme.fonts.regular.fontFamily },
                      heading1: { color: theme.colors.text, fontSize: 20, fontWeight: 'bold', marginBottom: 8, fontFamily: theme.fonts.bold.fontFamily },
                      heading2: { color: theme.colors.text, fontSize: 18, fontWeight: 'bold', marginBottom: 6, fontFamily: theme.fonts.bold.fontFamily },
                      heading3: { color: theme.colors.text, fontSize: 16, fontWeight: 'bold', marginBottom: 4, fontFamily: theme.fonts.bold.fontFamily },
                      paragraph: { color: theme.colors.text, marginBottom: 8, lineHeight: 22, fontFamily: theme.fonts.regular.fontFamily },
                      listItem: { color: theme.colors.text, marginBottom: 4, fontFamily: theme.fonts.regular.fontFamily },
                      bullet_list: { marginBottom: 8 },
                      ordered_list: { marginBottom: 8 },
                      code_inline: { backgroundColor: theme.colors.surface, color: theme.colors.primary, paddingHorizontal: 4, borderRadius: 3, fontFamily: theme.fonts.regular.fontFamily },
                      code_block: { backgroundColor: theme.colors.surface, padding: 8, borderRadius: 4, marginBottom: 8, fontFamily: theme.fonts.regular.fontFamily },
                      strong: { fontWeight: 'bold', color: theme.colors.text, fontFamily: theme.fonts.bold.fontFamily },
                      em: { fontStyle: 'italic', color: theme.colors.text, fontFamily: theme.fonts.regular.fontFamily },
                    }}
                  >
                    {suggestions}
                  </Markdown>
                ) : (
                  <BaseText style={{ color: theme.colors.disabledText }}>No suggestions available</BaseText>
                )}
              </SuggestionsCard>
              <MediumGap />
            </>
          )}

          <CardBase>
            <Heading2Text>Key Insights</Heading2Text>
            <MediumGap />
            <BaseText>
              • Average calories: {summaryStats.averageCalories} kcal{'\n'}
              • Average protein: {summaryStats.averageProtein} g{'\n'}
              • Average carbs: {summaryStats.averageCarbs} g{'\n'}
              {/* • Privacy mode: <BaseText style={{ fontWeight: '700' }}>{privacyMode.toUpperCase()}</BaseText> */}
            </BaseText>
            <MediumGap />
            <PrivacyBanner>
              {/* <BaseText style={{ fontSize: 12 }}>
                {privacyMode === 'green'
                  ? 'Green mode: Analysis runs locally only — no AI or server calls.'
                  : privacyMode === 'yellow'
                  ? 'Yellow mode: Local analysis only; suggestions limited.'
                  : 'Red mode: Full analysis and optional suggestions are enabled.'}
              </BaseText> */}
            </PrivacyBanner>
          </CardBase>
        </Column>
      </ScreenLayout>
    </>
  );
}
