import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';

const CHART_WIDTH = 300;
const CHART_HEIGHT = 110;
const PADDING = 12;

const buildSeriesPoints = (values, minVal, maxVal) => {
  const span = maxVal - minVal || 1;
  const usableWidth = CHART_WIDTH - PADDING * 2;
  const usableHeight = CHART_HEIGHT - PADDING * 2;

  return values.map((val, idx) => {
    const x =
      values.length === 1
        ? CHART_WIDTH / 2
        : PADDING + (idx / (values.length - 1)) * usableWidth;
    const y =
      PADDING + usableHeight - ((val - minVal) / span) * usableHeight;
    return { x, y, val };
  });
};

function MetricChart({ title, unit, values, minThreshold, maxThreshold, color }) {
  if (!values.length) return null;

  const allValues = [...values, minThreshold, maxThreshold];
  const minVal = Math.min(...allValues) - 1;
  const maxVal = Math.max(...allValues) + 1;
  const points = buildSeriesPoints(values, minVal, maxVal);
  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  const span = maxVal - minVal || 1;
  const usableHeight = CHART_HEIGHT - PADDING * 2;
  const maxLineY = PADDING + usableHeight - ((maxThreshold - minVal) / span) * usableHeight;
  const minLineY = PADDING + usableHeight - ((minThreshold - minVal) / span) * usableHeight;

  return (
    <View style={styles.chartCard}>
      <Text style={styles.chartTitle}>
        {title} ({unit})
      </Text>
      <Svg width="100%" height={CHART_HEIGHT} viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}>
        <Line
          x1={PADDING}
          y1={maxLineY}
          x2={CHART_WIDTH - PADDING}
          y2={maxLineY}
          stroke="#ef4444"
          strokeDasharray="4,4"
          strokeWidth="1"
        />
        <Line
          x1={PADDING}
          y1={minLineY}
          x2={CHART_WIDTH - PADDING}
          y2={minLineY}
          stroke="#3b82f6"
          strokeDasharray="4,4"
          strokeWidth="1"
        />
        {points.length > 1 ? (
          <Polyline
            fill="none"
            stroke={color}
            strokeWidth="2.5"
            points={polylinePoints}
          />
        ) : null}
        {points.map((pt, index) => {
          const outOfRange = pt.val < minThreshold || pt.val > maxThreshold;
          return (
            <Circle
              key={index}
              cx={pt.x}
              cy={pt.y}
              r={outOfRange ? 5 : 3.5}
              fill={outOfRange ? '#ef4444' : color}
            />
          );
        })}
      </Svg>
    </View>
  );
}

export default function ReadingsChart({ readings = [], location }) {
  if (!readings.length || !location) {
    return null;
  }

  const ordered = [...readings].sort(
    (a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime()
  );

  return (
    <View testID="readings-chart-container">
      <MetricChart
        title="Courbe Température"
        unit="°C"
        values={ordered.map((r) => r.temperature)}
        minThreshold={location.minTemp}
        maxThreshold={location.maxTemp}
        color="#f97316"
      />
      <MetricChart
        title="Courbe Humidité"
        unit="%"
        values={ordered.map((r) => r.humidity)}
        minThreshold={location.minHumidity}
        maxThreshold={location.maxHumidity}
        color="#0284c7"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  chartCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  chartTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
});
