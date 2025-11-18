/**
 * Metrics Collection
 *
 * Track application metrics (counters, gauges, histograms)
 * In production, can export to Prometheus, StatsD, CloudWatch, etc.
 */

export interface MetricLabels {
  [key: string]: string
}

export interface Counter {
  name: string
  value: number
  labels?: MetricLabels
  timestamp: Date
}

export interface Gauge {
  name: string
  value: number
  labels?: MetricLabels
  timestamp: Date
}

export interface Histogram {
  name: string
  value: number
  labels?: MetricLabels
  timestamp: Date
}

class Metrics {
  private counters: Map<string, Counter> = new Map()
  private gauges: Map<string, Gauge> = new Map()
  private histograms: Map<string, Histogram[]> = new Map()

  /**
   * Increment a counter
   */
  incrementCounter(name: string, labels?: MetricLabels, increment: number = 1): void {
    const key = this.getKey(name, labels)
    const existing = this.counters.get(key)

    if (existing) {
      existing.value += increment
      existing.timestamp = new Date()
    } else {
      this.counters.set(key, {
        name,
        value: increment,
        labels,
        timestamp: new Date(),
      })
    }
  }

  /**
   * Set a gauge value
   */
  setGauge(name: string, value: number, labels?: MetricLabels): void {
    const key = this.getKey(name, labels)
    this.gauges.set(key, {
      name,
      value,
      labels,
      timestamp: new Date(),
    })
  }

  /**
   * Record a histogram observation
   */
  observeHistogram(name: string, value: number, labels?: MetricLabels): void {
    const key = this.getKey(name, labels)
    const existing = this.histograms.get(key) || []

    existing.push({
      name,
      value,
      labels,
      timestamp: new Date(),
    })

    this.histograms.set(key, existing)

    // Keep only last 1000 observations per histogram
    if (existing.length > 1000) {
      existing.shift()
    }
  }

  /**
   * Get current counter value
   */
  getCounter(name: string, labels?: MetricLabels): number {
    const key = this.getKey(name, labels)
    return this.counters.get(key)?.value || 0
  }

  /**
   * Get current gauge value
   */
  getGauge(name: string, labels?: MetricLabels): number | undefined {
    const key = this.getKey(name, labels)
    return this.gauges.get(key)?.value
  }

  /**
   * Get histogram statistics
   */
  getHistogramStats(name: string, labels?: MetricLabels) {
    const key = this.getKey(name, labels)
    const observations = this.histograms.get(key) || []

    if (observations.length === 0) {
      return null
    }

    const values = observations.map((o) => o.value).sort((a, b) => a - b)
    const sum = values.reduce((a, b) => a + b, 0)
    const count = values.length

    return {
      count,
      sum,
      avg: sum / count,
      min: values[0],
      max: values[count - 1],
      p50: values[Math.floor(count * 0.5)],
      p95: values[Math.floor(count * 0.95)],
      p99: values[Math.floor(count * 0.99)],
    }
  }

  /**
   * Get all metrics in Prometheus format
   */
  toPrometheusFormat(): string {
    const lines: string[] = []

    // Counters
    this.counters.forEach((counter) => {
      const labelsStr = counter.labels ? this.formatLabels(counter.labels) : ''
      lines.push(`${counter.name}${labelsStr} ${counter.value}`)
    })

    // Gauges
    this.gauges.forEach((gauge) => {
      const labelsStr = gauge.labels ? this.formatLabels(gauge.labels) : ''
      lines.push(`${gauge.name}${labelsStr} ${gauge.value}`)
    })

    return lines.join('\n')
  }

  /**
   * Get all metrics as JSON
   */
  toJSON() {
    return {
      counters: Array.from(this.counters.values()),
      gauges: Array.from(this.gauges.values()),
      histograms: Object.fromEntries(
        Array.from(this.histograms.entries()).map(([key, observations]) => [
          key,
          this.getHistogramStats(observations[0].name, observations[0].labels),
        ])
      ),
    }
  }

  /**
   * Reset all metrics (useful for testing)
   */
  reset(): void {
    this.counters.clear()
    this.gauges.clear()
    this.histograms.clear()
  }

  private getKey(name: string, labels?: MetricLabels): string {
    if (!labels) return name
    const sortedLabels = Object.keys(labels)
      .sort()
      .map((k) => `${k}=${labels[k]}`)
      .join(',')
    return `${name}{${sortedLabels}}`
  }

  private formatLabels(labels: MetricLabels): string {
    const pairs = Object.entries(labels).map(([k, v]) => `${k}="${v}"`)
    return `{${pairs.join(',')}}`
  }
}

export const metrics = new Metrics()

/**
 * Middleware to measure API endpoint latency
 */
export function measureLatency<T>(
  metricName: string,
  fn: () => Promise<T>,
  labels?: MetricLabels
): Promise<T> {
  const start = Date.now()

  return fn().finally(() => {
    const duration = Date.now() - start
    metrics.observeHistogram(metricName, duration, labels)
  })
}
