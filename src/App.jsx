import React, { useState, useEffect, useMemo } from 'react';
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ComposedChart, Line, ReferenceLine
} from 'recharts';
import { RefreshCw, Wand2, Info, ChevronRight, Settings2 } from 'lucide-react';

const Card = ({ title, children, className = '' }) => (
  <div className={`card ${className}`}>
    <div className="card-header">
      <h3 className="card-title">{title}</h3>
    </div>
    {children}
  </div>
);

const Slider = ({ label, value, min, max, step, onChange }) => (
  <div className="slider-container">
    <div className="slider-label">
      <span>{label}</span>
      <span className="slider-value">{value.toFixed(2)}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
    />
  </div>
);

const generateData = (n = 50, trueW1, trueW2, trueB, noiseLevel = 2) => {
  const data = [];
  for (let i = 0; i < n; i++) {
    const x1 = Math.random() * 10;
    const x2 = Math.random() * 10;
    const noise = (Math.random() - 0.5) * noiseLevel * 2;
    const y = trueW1 * x1 + trueW2 * x2 + trueB + noise;
    data.push({ x1, x2, y });
  }
  return data;
};

function App() {
  // Model State
  const [params, setParams] = useState({ w1: 1, w2: 1, b: 0 });
  const [trueParams, setTrueParams] = useState({ w1: 2.5, w2: -1.5, b: 5 });
  const [data, setData] = useState([]);

  // Initialize data
  useEffect(() => {
    setData(generateData(50, trueParams.w1, trueParams.w2, trueParams.b));
  }, [trueParams]);

  // Derived Data with Predictions
  const processedData = useMemo(() => {
    return data.map(point => ({
      ...point,
      y_pred: params.w1 * point.x1 + params.w2 * point.x2 + params.b,
      residual: point.y - (params.w1 * point.x1 + params.w2 * point.x2 + params.b)
    }));
  }, [data, params]);

  // Metrics
  const metrics = useMemo(() => {
    if (processedData.length === 0) return { mse: 0, mae: 0 };
    const mse = processedData.reduce((acc, p) => acc + Math.pow(p.y - p.y_pred, 2), 0) / processedData.length;
    const mae = processedData.reduce((acc, p) => acc + Math.abs(p.y - p.y_pred), 0) / processedData.length;
    return { mse, mae };
  }, [processedData]);

  // Lines for 2D Projections (Marginal Effects)
  // We plot the line y = w1*x1 + (w2*mean(x2) + b)
  const meanX1 = data.length ? data.reduce((a, b) => a + b.x1, 0) / data.length : 0;
  const meanX2 = data.length ? data.reduce((a, b) => a + b.x2, 0) / data.length : 0;

  const lineDataX1 = useMemo(() => {
    const minX1 = 0, maxX1 = 10;
    const intercept = params.w2 * meanX2 + params.b;
    return [
      { x1: minX1, boundary: params.w1 * minX1 + intercept },
      { x1: maxX1, boundary: params.w1 * maxX1 + intercept }
    ];
  }, [params, meanX2]);

  const lineDataX2 = useMemo(() => {
    const minX2 = 0, maxX2 = 10;
    const intercept = params.w1 * meanX1 + params.b;
    return [
      { x2: minX2, boundary: params.w2 * minX2 + intercept },
      { x2: maxX2, boundary: params.w2 * maxX2 + intercept }
    ];
  }, [params, meanX1]);

  const handleRandomize = () => {
    const newParams = {
      w1: (Math.random() - 0.5) * 10,
      w2: (Math.random() - 0.5) * 10,
      b: (Math.random() - 0.5) * 10 + 5
    };
    setTrueParams(newParams);
  };

  const handleAutoFit = () => {
    // Animate to true params? or just set them.
    // For a "tool", just setting them is fine, or maybe adding some noise/offset to show "estimated" vs "true"
    // But let's just snap to true for "magical fix"
    setParams({ ...trueParams });
  };

  return (
    <div className="container">
      <header className="app-header">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="app-title">Multiple Regression Analysis</h1>
            <p className="app-subtitle">Interactive exploration of feature weights and biases</p>
          </div>
          <div className="flex gap-md">
            <button className="card flex items-center gap-sm px-4 py-2" onClick={handleRandomize} style={{ padding: '0.75rem 1.5rem', gap: '0.5rem' }}>
              <RefreshCw size={18} /> New Dataset
            </button>
            <button className="card flex items-center gap-sm px-4 py-2" onClick={handleAutoFit} style={{ padding: '0.75rem 1.5rem', gap: '0.5rem', color: 'var(--accent-primary)', borderColor: 'var(--accent-primary)' }}>
              <Wand2 size={18} /> Auto Fit
            </button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-lg">
        {/* Left Panel: Equation & Controls */}
        <div className="col-span-12 lg:col-span-4" style={{ gridColumn: 'span 4' }}>
          <div className="equation-box">
            y = <span style={{ color: 'var(--text-main)' }}>{params.w1.toFixed(2)}</span>x₁ + <span style={{ color: 'var(--text-main)' }}>{params.w2.toFixed(2)}</span>x₂ + <span style={{ color: 'var(--text-main)' }}>{params.b.toFixed(2)}</span>
          </div>

          <Card title="Model Parameters">
            <Slider
              label="Weight 1 (x₁ impact)"
              value={params.w1}
              min={-5} max={5} step={0.1}
              onChange={(v) => setParams(p => ({ ...p, w1: v }))}
            />
            <Slider
              label="Weight 2 (x₂ impact)"
              value={params.w2}
              min={-5} max={5} step={0.1}
              onChange={(v) => setParams(p => ({ ...p, w2: v }))}
            />
            <Slider
              label="Bias (Intercept)"
              value={params.b}
              min={-10} max={20} step={0.5}
              onChange={(v) => setParams(p => ({ ...p, b: v }))}
            />
          </Card>

          <div className="metric-grid">
            <div className="metric">
              <div className="metric-label">MSE Loss</div>
              <div className="metric-value" style={{ color: metrics.mse < 5 ? 'var(--success)' : 'var(--error)' }}>
                {metrics.mse.toFixed(2)}
              </div>
            </div>
            <div className="metric">
              <div className="metric-label">MAE</div>
              <div className="metric-value">
                {metrics.mae.toFixed(2)}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 'var(--space-lg)', color: 'var(--text-dim)', fontSize: '0.875rem', lineHeight: '1.6' }}>
            <p className="flex items-center gap-sm" style={{ marginBottom: '0.5rem' }}><Info size={16} /> <strong>Instructions</strong></p>
            <p>Adjust the weights to fit the model to the data.</p>
            <p>• <strong>x₁ Projection:</strong> Shows response to x₁ holding x₂ constant at mean.</p>
            <p>• <strong>x₂ Projection:</strong> Shows response to x₂ holding x₁ constant at mean.</p>
            <p>• <strong>Predicted vs Actual:</strong> A perfect model aligns all points on the diagonal line.</p>
          </div>
        </div>

        {/* Right Panel: Visualization */}
        <div className="col-span-12 lg:col-span-8" style={{ gridColumn: 'span 8', display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>

          {/* Top Row: Marginal Projections */}
          <div className="grid grid-cols-2 gap-lg" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
            <Card title="x₁ Projection (at x₂ mean)">
              <div className="chart-container">
                <ComposedChart width={400} height={300} data={processedData} margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="x1" type="number" stroke="#666" domain={[0, 10]} />
                  <YAxis stroke="#666" />
                  <Tooltip contentStyle={{ backgroundColor: '#222', borderColor: '#444' }} />
                  <Scatter name="Data" dataKey="y" fill="#555" fillOpacity={0.5} />
                  <Line
                    data={lineDataX1}
                    dataKey="boundary"
                    type="monotone"
                    stroke="var(--accent-primary)"
                    strokeWidth={3}
                    dot={false}
                    activeDot={false}
                    name="Model"
                  />
                </ComposedChart>
              </div>
            </Card>

            <Card title="x₂ Projection (at x₁ mean)">
              <div className="chart-container">
                <ComposedChart width={400} height={300} data={processedData} margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="x2" type="number" stroke="#666" domain={[0, 10]} />
                  <YAxis stroke="#666" />
                  <Tooltip contentStyle={{ backgroundColor: '#222', borderColor: '#444' }} />
                  <Scatter name="Data" dataKey="y" fill="#555" fillOpacity={0.5} />
                  <Line
                    data={lineDataX2}
                    dataKey="boundary"
                    type="monotone"
                    stroke="var(--accent-primary)"
                    strokeWidth={3}
                    dot={false}
                    activeDot={false}
                    name="Model"
                  />
                </ComposedChart>
              </div>
            </Card>
          </div>

          {/* Bottom Row: Predicted vs Actual */}
          <Card title="Predicted vs Actual">
            <div className="chart-container" style={{ height: '350px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis
                    type="number"
                    dataKey="y"
                    name="Actual"
                    stroke="#666"
                    domain={['auto', 'auto']}
                    label={{ value: 'Actual Values', position: 'insideBottom', offset: -10, fill: '#666' }}
                  />
                  <YAxis
                    type="number"
                    dataKey="y_pred"
                    name="Predicted"
                    stroke="#666"
                    domain={['auto', 'auto']}
                    label={{ value: 'Predicted Values', angle: -90, position: 'insideLeft', fill: '#666' }}
                  />
                  <Tooltip
                    cursor={{ strokeDasharray: '3 3' }}
                    contentStyle={{ backgroundColor: '#222', borderColor: '#444' }}
                  />
                  <Scatter name="Prediction Accuracy" data={processedData} fill="var(--accent-primary)" />

                  {/* Diagonal line for perfect fit */}
                  <ReferenceLine
                    segment={[{ x: -100, y: -100 }, { x: 100, y: 100 }]}
                    stroke="#444"
                    strokeDasharray="5 5"
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default App;
