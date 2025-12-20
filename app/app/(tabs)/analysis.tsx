import React, { useMemo, useState } from 'react';
import { Alert, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import styled, { useTheme } from 'styled-components/native';
import Header from '../../components/Header';
import { CardBase } from '../../components/styles/card';
import { Column, LargeGap, MediumGap, ScreenLayout } from '../../components/styles/layouts';
import { BaseText, Heading1Text, Heading2Text } from '../../components/styles/typography';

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

const SmallBarRow = styled.View`
  margin-top: 8px;
`;

const SmallBarLabelRow = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;

const SmallBar = styled.View`
  height: 12px;
  background-color: ${({ theme }) => theme.colors.border};
  border-radius: 6px;
  overflow: hidden;
  width: 100%;
  margin-top: 6px;
`;

const SmallBarFill = styled.View<{ ratio: number }>`
  height: 100%;
  width: ${(p) => `${Math.max(0, Math.min(100, Math.round(p.ratio * 100)))}%`};
  background-color: ${({ theme }) => theme.colors.primary};
`;

const ExportButton = styled.TouchableOpacity.attrs<{ disabled?: boolean }>(() => ({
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

const MetricValue = styled.Text`
  font-family: ${({ theme }) => theme.fonts.bold.fontFamily};
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.primary};
`;

/* ---------------------- Types & helpers ---------------------- */

type PrivacyMode = 'green' | 'yellow' | 'red';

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
function calculateStreaks(
  entries: DailyEntry[],
  targets: Target,
  selectedGoals = { calories: true, protein: true, carbs: true },
) {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  const map = sorted.map((e) => {
    const metCalories = !selectedGoals.calories || e.calories <= targets.calories;
    const metProtein = !selectedGoals.protein || e.protein >= targets.protein;
    const metCarbs = !selectedGoals.carbs || e.carbs <= targets.carbs;
    const metAll = metCalories && metProtein && metCarbs;
    return { date: e.date, metAll };
  });

  let best = 0;
  let run = 0;
  for (const d of map) {
    if (d.metAll) {
      run += 1;
      best = Math.max(best, run);
    } else {
      run = 0;
    }
  }

  // current streak = consecutive metAll days at the end
  let current = 0;
  for (let i = map.length - 1; i >= 0; i--) {
    if (map[i].metAll) current++;
    else break;
  }

  return { currentStreak: current, bestStreak: best, dayMap: map };
}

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

/* ---------------------- Mock data (replace with real app data) ---------------------- */

/* Replace these local mock values with real context/store values in your app */
const mockTargets: Target = { calories: 2200, protein: 75, carbs: 300 };
const mockDailyEntries: DailyEntry[] = (() => {
  // generate last 14 days of mock data
  const arr: DailyEntry[] = [];
  const now = new Date();
  for (let i = 0; i < 40; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    arr.push({
      date: d.toISOString().split('T')[0],
      calories: 1800 + (i % 5) * 120,
      protein: 60 + (i % 7) * 5,
      carbs: 220 + (i % 6) * 10,
    });
  }
  return arr;
})();

/* ---------------------- Main component ---------------------- */

export default function AnalysisScreen() {
  // Replace with actual privacy mode from your store/context
  const [privacyMode] = useState<PrivacyMode>('green'); // 'green'|'yellow'|'red'
  const [timeRange, setTimeRange] = useState<'weekly' | 'monthly' | 'yearly'>('weekly');

  // Replace with real data from context/store
  const dailyEntries = mockDailyEntries;
  const targets = mockTargets;

  const streaks = useMemo(() => calculateStreaks(dailyEntries, targets), [dailyEntries, targets]);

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

    // TODO: Integrate view capture and PDF generation:
    // 1) Capture chart views with `react-native-view-shot` (captureRef)
    // 2) Build HTML including captured images & summary stats
    // 3) Use `expo-print` -> Print.printToFileAsync({ html }) to generate PDF
    // 4) Use `expo-sharing` to share/save file
  }

  const screenWidth = Dimensions.get('window').width - 48; // adjust for padding
  const labels = aggregated.labels;
  const caloriesActual = aggregated.buckets.map((b) => b.calories);
  const caloriesTarget = aggregated.buckets.map((b) => b.targetCalories);

  const chartConfig = {
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`, // primary
    labelColor: (opacity = 1) => `rgba(0,0,0, ${opacity})`,
    propsForDots: { r: '3' },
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
                accessibilityLabel={`Current streak ${streaks.currentStreak} days`}
              >
                🔥 {streaks.currentStreak} d
              </StreakNumber>
            </StreakRow>
            <MediumGap />
            <StreakRow>
              <BaseText>Best streak</BaseText>
              <MetricValue>{streaks.bestStreak} d</MetricValue>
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
                  <Heading2Text>Calories</Heading2Text>
                  <LineChart
                    data={{
                      labels,
                      datasets: [
                        { data: caloriesActual, color: () => 'rgba(33,150,243,1)', strokeWidth: 2 },
                        { data: caloriesTarget, color: () => 'rgba(200,200,200,0.8)', strokeWidth: 1 },
                      ],
                    }}
                    width={screenWidth}
                    height={140}
                    chartConfig={chartConfig}
                    bezier
                    withInnerLines={false}
                    withDots={true}
                    style={{ marginVertical: 8 }}
                  />

                  {/* Protein chart */}
                  <Heading2Text>Protein</Heading2Text>
                  <LineChart
                    data={{
                      labels,
                      datasets: [
                        { data: aggregated.buckets.map((b) => b.protein), color: () => 'rgba(76,175,80,1)', strokeWidth: 2 },
                        { data: Array(labels.length).fill(targets.protein), color: () => 'rgba(200,200,200,0.8)', strokeWidth: 1 },
                      ],
                    }}
                    width={screenWidth}
                    height={120}
                    chartConfig={chartConfig}
                    withDots={false}
                  />

                  {/* Carbs chart */}
                  <Heading2Text>Carbs</Heading2Text>
                  <LineChart
                    data={{
                      labels,
                      datasets: [
                        { data: aggregated.buckets.map((b) => b.carbs), color: () => 'rgba(255,152,0,1)', strokeWidth: 2 },
                        { data: Array(labels.length).fill(targets.carbs), color: () => 'rgba(200,200,200,0.8)', strokeWidth: 1 },
                      ],
                    }}
                    width={screenWidth}
                    height={120}
                    chartConfig={chartConfig}
                    withDots={false}
                  />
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
